import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ProviderStrategy } from './provider-strategy.entity';
import { TradingSymbol } from './trading-symbol.entity';

@Entity('exchange_providers')
export class ExchangeProvider {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ProviderStrategy, (ps) => ps.provider, { cascade: true })
  providerStrategies: ProviderStrategy[];

  @OneToMany(() => TradingSymbol, (s) => s.provider, { cascade: true })
  symbols: TradingSymbol[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
