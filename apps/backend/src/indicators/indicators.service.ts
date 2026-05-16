import { Injectable } from '@nestjs/common';
import Decimal from 'decimal.js';
import { OHLCV } from '../providers/types';

export interface BBResult {
  upper: Decimal;
  middle: Decimal;
  lower: Decimal;
}

@Injectable()
export class IndicatorsService {
  /** Рассчитать экспоненциальную скользящую среднюю */
  calculateEMA(prices: Decimal[], period: number): Decimal[] {
    if (prices.length < period) return [];

    const k = new Decimal(2).dividedBy(period + 1);
    const result: Decimal[] = [];
    let ema = prices.slice(0, period).reduce((a, b) => a.plus(b), new Decimal(0)).dividedBy(period);
    result.push(ema);

    for (let i = period; i < prices.length; i++) {
      ema = prices[i].times(k).plus(ema.times(new Decimal(1).minus(k)));
      result.push(ema);
    }

    return result;
  }

  /** Рассчитать индекс относительной силы */
  calculateRSI(prices: Decimal[], period: number): Decimal[] {
    if (prices.length < period + 1) return [];

    const result: Decimal[] = [];
    let gains = new Decimal(0);
    let losses = new Decimal(0);

    for (let i = 1; i <= period; i++) {
      const change = prices[i].minus(prices[i - 1]);
      if (change.greaterThan(0)) gains = gains.plus(change);
      else losses = losses.plus(change.abs());
    }

    let avgGain = gains.dividedBy(period);
    let avgLoss = losses.dividedBy(period);

    const computeRsi = (ag: Decimal, al: Decimal): Decimal => {
      if (al.isZero()) return new Decimal(100);
      const rs = ag.dividedBy(al);
      return new Decimal(100).minus(new Decimal(100).dividedBy(rs.plus(1)));
    };

    result.push(computeRsi(avgGain, avgLoss));

    for (let i = period + 1; i < prices.length; i++) {
      const change = prices[i].minus(prices[i - 1]);
      const gain = change.greaterThan(0) ? change : new Decimal(0);
      const loss = change.lessThan(0) ? change.abs() : new Decimal(0);

      avgGain = avgGain.times(period - 1).plus(gain).dividedBy(period);
      avgLoss = avgLoss.times(period - 1).plus(loss).dividedBy(period);

      result.push(computeRsi(avgGain, avgLoss));
    }

    return result;
  }

  /** Рассчитать средний истинный диапазон */
  calculateATR(candles: OHLCV[], period: number): Decimal[] {
    if (candles.length < period + 1) return [];

    const trueRanges: Decimal[] = [];

    for (let i = 1; i < candles.length; i++) {
      const highLow = candles[i].high.minus(candles[i].low);
      const highClose = candles[i].high.minus(candles[i - 1].close).abs();
      const lowClose = candles[i].low.minus(candles[i - 1].close).abs();
      trueRanges.push(Decimal.max(highLow, highClose, lowClose));
    }

    const result: Decimal[] = [];
    let atr = trueRanges.slice(0, period).reduce((a, b) => a.plus(b), new Decimal(0)).dividedBy(period);
    result.push(atr);

    for (let i = period; i < trueRanges.length; i++) {
      atr = atr.times(period - 1).plus(trueRanges[i]).dividedBy(period);
      result.push(atr);
    }

    return result;
  }

  /** Рассчитать простую скользящую среднюю объёма */
  calculateVolumeSMA(volumes: Decimal[], period: number): Decimal[] {
    if (volumes.length < period) return [];

    const result: Decimal[] = [];

    for (let i = period - 1; i < volumes.length; i++) {
      const sum = volumes.slice(i - period + 1, i + 1).reduce((a, b) => a.plus(b), new Decimal(0));
      result.push(sum.dividedBy(period));
    }

    return result;
  }

  /** Рассчитать канал Дончиана (верхний и нижний) */
  calculateDonchian(candles: OHLCV[], period: number): { upper: Decimal; lower: Decimal }[] {
    if (candles.length < period) return [];

    const result: { upper: Decimal; lower: Decimal }[] = [];

    for (let i = period - 1; i < candles.length; i++) {
      const slice = candles.slice(i - period + 1, i + 1);
      const upper = slice.reduce((max, c) => Decimal.max(max, c.high), new Decimal(0));
      const lower = slice.reduce((min, c) => Decimal.min(min, c.low), new Decimal(Infinity));
      result.push({ upper, lower });
    }

    return result;
  }

  /** Рассчитать полосы Боллинджера */
  calculateBollingerBands(prices: Decimal[], period: number, multiplier = 2): BBResult[] {
    if (prices.length < period) return [];

    const result: BBResult[] = [];

    for (let i = period - 1; i < prices.length; i++) {
      const slice = prices.slice(i - period + 1, i + 1);
      const mean = slice.reduce((a, b) => a.plus(b), new Decimal(0)).dividedBy(period);
      const variance = slice
        .map((p) => p.minus(mean).pow(2))
        .reduce((a, b) => a.plus(b), new Decimal(0))
        .dividedBy(period);
      const stdDev = variance.sqrt().times(multiplier);

      result.push({
        upper: mean.plus(stdDev),
        middle: mean,
        lower: mean.minus(stdDev),
      });
    }

    return result;
  }
}
