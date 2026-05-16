import { Injectable } from '@nestjs/common';
import Decimal from 'decimal.js';
import { IStrategy, Signal, SignalDirection } from '../strategy.interface';
import { OHLCV, ProviderName } from '../../providers/types';
import { BotConfig } from '../../bot-config/bot-config.entity';
import { IndicatorsService } from '../../indicators/indicators.service';

@Injectable()
export class MtfRsiStrategy implements IStrategy {
  readonly name = 'MTF_RSI';
  readonly title = 'MTF RSI Дивергенция';
  readonly description = 'Мультитаймфреймная стратегия: EMA200 (4H) определяет тренд, RSI (15m) ищет перекупленность/перепроданность с объёмным подтверждением.';
  readonly riskLevel = 'safe' as const;
  readonly defaultParams = {
    timeframeFast: '15m', timeframeSlow: '4h',
    rsiPeriod: 14, rsiOversold: 35, rsiOverbought: 65,
    emaPeriod: 200, atrPeriod: 14, stopLossMult: 2, takeProfitMult: 4,
    capitalPct: 0.1, donchianPeriod: 20, leverage: 1, marginType: 'ISOLATED',
  };
  readonly requiredProvider: ProviderName | 'any' = ProviderName.TRADERNET;

  constructor(private readonly indicators: IndicatorsService) {}

  /** Проанализировать свечи и вернуть торговый сигнал или null */
  analyze(candles: OHLCV[], config: BotConfig): Signal | null {
    if (candles.length < 210) return null;

    const closes = candles.map((c) => c.close);
    const volumes = candles.map((c) => c.volume);

    const ema200 = this.indicators.calculateEMA(closes, config.emaPeriod || 200);
    if (ema200.length === 0) return null;

    const lastEma = ema200[ema200.length - 1];
    const lastClose = closes[closes.length - 1];
    const prevClose = closes[closes.length - 2];

    const allowLong = lastClose.greaterThan(lastEma);
    const allowShort = lastClose.lessThan(lastEma);

    const rsi = this.indicators.calculateRSI(closes, config.rsiPeriod || 14);
    if (rsi.length === 0) return null;

    const lastRsi = rsi[rsi.length - 1];
    const volumeSma = this.indicators.calculateVolumeSMA(volumes, 20);
    const lastVolumeSma = volumeSma[volumeSma.length - 1];
    const lastVolume = volumes[volumes.length - 1];

    const volumeOk = lastVolume.greaterThan(lastVolumeSma.times(1.5));

    const atr = this.indicators.calculateATR(candles, config.atrPeriod || 14);
    if (atr.length === 0) return null;
    const lastAtr = atr[atr.length - 1];

    const stopLossMult = new Decimal(config.stopLossMult || 2);
    const takeProfitMult = new Decimal(config.takeProfitMult || 4);

    if (allowLong && lastRsi.lessThan(config.rsiOversold || 35) && volumeOk) {
      return {
        direction: SignalDirection.LONG,
        stopLoss: lastClose.minus(lastAtr.times(stopLossMult)),
        takeProfit: lastClose.plus(lastAtr.times(takeProfitMult)),
        confidence: 0.75,
        reason: `RSI ${lastRsi.toFixed(1)} oversold, volume spike, EMA200 uptrend`,
      };
    }

    if (allowShort && lastRsi.greaterThan(config.rsiOverbought || 65) && volumeOk) {
      return {
        direction: SignalDirection.SHORT,
        stopLoss: lastClose.plus(lastAtr.times(stopLossMult)),
        takeProfit: lastClose.minus(lastAtr.times(takeProfitMult)),
        confidence: 0.72,
        reason: `RSI ${lastRsi.toFixed(1)} overbought, volume spike, EMA200 downtrend`,
      };
    }

    return null;
  }
}
