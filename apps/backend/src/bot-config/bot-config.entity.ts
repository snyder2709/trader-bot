import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ProviderName } from '../providers/types';

export enum StrategyType {
  MTF_RSI = 'MTF_RSI',
  DONCHIAN = 'DONCHIAN',
  FUTURES_BREAKOUT = 'FUTURES_BREAKOUT',
}

@Entity('bot_configs')
export class BotConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  symbol: string;

  @Column({ type: 'enum', enum: StrategyType })
  strategy: StrategyType;

  @Column({ type: 'enum', enum: ProviderName })
  provider: ProviderName;

  @Column({ default: '15m' })
  timeframeFast: string;

  @Column({ default: '4h' })
  timeframeSlow: string;

  @Column('decimal', { precision: 5, scale: 4, default: 0.1 })
  capitalPct: string;

  @Column('decimal', { precision: 5, scale: 2, default: 2 })
  stopLossMult: string;

  @Column('decimal', { precision: 5, scale: 2, default: 4 })
  takeProfitMult: string;

  @Column({ default: 14 })
  rsiPeriod: number;

  @Column({ default: 35 })
  rsiOversold: number;

  @Column({ default: 65 })
  rsiOverbought: number;

  @Column({ default: 200 })
  emaPeriod: number;

  @Column({ default: 14 })
  atrPeriod: number;

  @Column({ default: 20 })
  donchianPeriod: number;

  @Column({ default: 3 })
  leverage: number;

  @Column({ default: 'ISOLATED' })
  marginType: 'ISOLATED' | 'CROSS';

  @Column({ default: true })
  isPaper: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  shadowCompletedTrades: number;

  @Column({ default: 50 })
  shadowGateRequired: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
