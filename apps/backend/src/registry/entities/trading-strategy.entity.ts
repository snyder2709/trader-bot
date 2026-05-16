import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ProviderStrategy } from './provider-strategy.entity';

@Entity('trading_strategies')
export class TradingStrategy {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ default: 'safe' })
  riskLevel: 'safe' | 'risky';

  @Column({ type: 'jsonb', default: '{}' })
  defaultParams: Record<string, unknown>;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ProviderStrategy, (ps) => ps.strategy, { cascade: true })
  providerStrategies: ProviderStrategy[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
