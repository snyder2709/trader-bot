import Decimal from 'decimal.js';
import { OHLCV } from '../providers/types';
import { ProviderName } from '../providers/types';
import { BotConfig } from '../bot-config/bot-config.entity';

export enum SignalDirection {
  LONG = 'LONG',
  SHORT = 'SHORT',
}

export interface Signal {
  direction: SignalDirection;
  stopLoss: Decimal;
  takeProfit: Decimal;
  confidence: number;
  reason: string;
}

export interface IStrategy {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly riskLevel: 'safe' | 'risky';
  readonly requiredProvider: ProviderName | 'any';
  readonly defaultParams: Record<string, unknown>;
  /** Проанализировать свечи и вернуть торговый сигнал или null */
  analyze(candles: OHLCV[], config: BotConfig): Signal | null;
}
