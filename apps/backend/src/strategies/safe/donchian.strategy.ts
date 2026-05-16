import { Injectable } from '@nestjs/common';
import Decimal from 'decimal.js';
import { IStrategy, Signal, SignalDirection } from '../strategy.interface';
import { OHLCV, ProviderName } from '../../providers/types';
import { BotConfig } from '../../bot-config/bot-config.entity';
import { IndicatorsService } from '../../indicators/indicators.service';

@Injectable()
export class DonchianStrategy implements IStrategy {
  readonly name = 'DONCHIAN';
  readonly title = 'Donchian Channel';
  readonly description = 'Пробой канала Дончиана (20 свечей). Лонг при пробое верхней границы, шорт — нижней. ATR-стоп.';
  readonly riskLevel = 'safe' as const;
  readonly defaultParams = {
    timeframeFast: '15m', timeframeSlow: '4h',
    donchianPeriod: 20, atrPeriod: 14, stopLossMult: 2, takeProfitMult: 4,
    capitalPct: 0.1, rsiPeriod: 14, rsiOversold: 35, rsiOverbought: 65,
    emaPeriod: 200, leverage: 1, marginType: 'ISOLATED',
  };
  readonly requiredProvider: ProviderName | 'any' = 'any';

  constructor(private readonly indicators: IndicatorsService) {}

  /** Проанализировать свечи и вернуть торговый сигнал или null */
  analyze(candles: OHLCV[], config: BotConfig): Signal | null {
    const period = config.donchianPeriod || 20;
    if (candles.length < period + 1) return null;

    const donchian = this.indicators.calculateDonchian(candles, period);
    if (donchian.length < 2) return null;

    const lastDonchian = donchian[donchian.length - 1];
    const prevDonchian = donchian[donchian.length - 2];

    const lastClose = candles[candles.length - 1].close;

    const atr = this.indicators.calculateATR(candles, config.atrPeriod || 14);
    if (atr.length === 0) return null;
    const lastAtr = atr[atr.length - 1];

    const stopLossMult = new Decimal(config.stopLossMult || 2);
    const takeProfitMult = new Decimal(config.takeProfitMult || 4);

    if (lastClose.greaterThan(prevDonchian.upper)) {
      return {
        direction: SignalDirection.LONG,
        stopLoss: lastClose.minus(lastAtr.times(stopLossMult)),
        takeProfit: lastClose.plus(lastAtr.times(takeProfitMult)),
        confidence: 0.70,
        reason: `Donchian breakout UP: ${lastClose.toFixed(2)} > ${prevDonchian.upper.toFixed(2)}`,
      };
    }

    if (lastClose.lessThan(prevDonchian.lower)) {
      return {
        direction: SignalDirection.SHORT,
        stopLoss: lastClose.plus(lastAtr.times(stopLossMult)),
        takeProfit: lastClose.minus(lastAtr.times(takeProfitMult)),
        confidence: 0.68,
        reason: `Donchian breakout DOWN: ${lastClose.toFixed(2)} < ${prevDonchian.lower.toFixed(2)}`,
      };
    }

    return null;
  }
}
