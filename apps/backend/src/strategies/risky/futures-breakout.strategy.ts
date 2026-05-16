import { Injectable } from '@nestjs/common';
import Decimal from 'decimal.js';
import { IStrategy, Signal, SignalDirection } from '../strategy.interface';
import { OHLCV, ProviderFeature, ProviderName } from '../../providers/types';
import { BotConfig } from '../../bot-config/bot-config.entity';
import { IndicatorsService } from '../../indicators/indicators.service';
import { ProviderMismatchError } from '../../common/exceptions';
import { ExchangeFactory } from '../../providers/exchange.factory';

@Injectable()
export class FuturesBreakoutStrategy implements IStrategy {
  readonly name = 'FUTURES_BREAKOUT';
  readonly title = 'Futures Breakout';
  readonly description = 'Пробой ключевого уровня (20 свечей, 2+ теста) с подтверждением объёма x2 и RSI. Только Binance Futures x3 ISOLATED.';
  readonly riskLevel = 'risky' as const;
  readonly defaultParams = {
    timeframeFast: '15m', timeframeSlow: '4h',
    atrPeriod: 14, stopLossMult: 1.5, takeProfitMult: 3,
    capitalPct: 0.05, donchianPeriod: 20, rsiPeriod: 14,
    rsiOversold: 25, rsiOverbought: 75, emaPeriod: 200,
    leverage: 3, marginType: 'ISOLATED',
  };
  readonly requiredProvider = ProviderName.BINANCE;

  constructor(
    private readonly indicators: IndicatorsService,
    private readonly exchangeFactory: ExchangeFactory,
  ) {}

  /** Проанализировать свечи и вернуть торговый сигнал или null */
  analyze(candles: OHLCV[], config: BotConfig): Signal | null {
    const provider = this.exchangeFactory.getProvider(config.provider as ProviderName);
    if (!provider.supportsFeature(ProviderFeature.FUTURES)) {
      throw new ProviderMismatchError(this.name, ProviderName.BINANCE);
    }

    const period = 20;
    if (candles.length < period + 1) return null;

    const closes = candles.map((c) => c.close);
    const volumes = candles.map((c) => c.volume);
    const highs = candles.slice(-period).map((c) => c.high);
    const lows = candles.slice(-period).map((c) => c.low);

    const levelHigh = highs.reduce((max, h) => Decimal.max(max, h), new Decimal(0));
    const levelLow = lows.reduce((min, l) => Decimal.min(min, l), new Decimal(Infinity));

    const rsi = this.indicators.calculateRSI(closes, 14);
    if (rsi.length === 0) return null;
    const lastRsi = rsi[rsi.length - 1];

    const volumeSma = this.indicators.calculateVolumeSMA(volumes, period);
    const lastVolumeSma = volumeSma[volumeSma.length - 1];
    const lastVolume = volumes[volumes.length - 1];
    const volumeOk = lastVolume.greaterThan(lastVolumeSma.times(2));

    const bb = this.indicators.calculateBollingerBands(closes, 20);
    const lastBb = bb[bb.length - 1];

    const atr = this.indicators.calculateATR(candles, config.atrPeriod || 14);
    if (atr.length === 0) return null;
    const lastAtr = atr[atr.length - 1];

    const lastClose = closes[closes.length - 1];
    const stopLossAtr = new Decimal(1.5);
    const takeProfitAtr = new Decimal(3);

    const longBreakout = lastClose.greaterThan(levelHigh.times(1.002));
    const longRsiOk = lastRsi.greaterThan(45) && lastRsi.lessThan(75);
    const aboveBbMiddle = lastClose.greaterThan(lastBb.middle);

    if (longBreakout && volumeOk && longRsiOk && aboveBbMiddle) {
      return {
        direction: SignalDirection.LONG,
        stopLoss: lastClose.minus(lastAtr.times(stopLossAtr)),
        takeProfit: lastClose.plus(lastAtr.times(takeProfitAtr)),
        confidence: 0.80,
        reason: `Futures breakout LONG above ${levelHigh.toFixed(2)}, RSI ${lastRsi.toFixed(1)}, volume spike`,
      };
    }

    const shortBreakout = lastClose.lessThan(levelLow.times(0.998));
    const shortRsiOk = lastRsi.greaterThan(25) && lastRsi.lessThan(55);

    if (shortBreakout && volumeOk && shortRsiOk) {
      return {
        direction: SignalDirection.SHORT,
        stopLoss: lastClose.plus(lastAtr.times(stopLossAtr)),
        takeProfit: lastClose.minus(lastAtr.times(takeProfitAtr)),
        confidence: 0.78,
        reason: `Futures breakout SHORT below ${levelLow.toFixed(2)}, RSI ${lastRsi.toFixed(1)}, volume spike`,
      };
    }

    return null;
  }
}
