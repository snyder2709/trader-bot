import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('backtest_results')
export class BacktestResult {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  strategy: string;

  @Column()
  provider: string;

  @Column('decimal', { precision: 10, scale: 4 })
  profitFactor: string;

  @Column('decimal', { precision: 10, scale: 4 })
  maxDrawdown: string;

  @Column()
  totalTrades: number;

  @Column('decimal', { precision: 5, scale: 4 })
  winRate: string;

  @Column('jsonb', { nullable: true })
  params: Record<string, unknown>;

  @Column({ default: false })
  passed: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
