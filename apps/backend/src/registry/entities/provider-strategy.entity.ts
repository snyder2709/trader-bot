import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ExchangeProvider } from './exchange-provider.entity';
import { TradingStrategy } from './trading-strategy.entity';

@Entity('provider_strategies')
export class ProviderStrategy {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ExchangeProvider, (p) => p.providerStrategies, { onDelete: 'CASCADE' })
  @JoinColumn()
  provider: ExchangeProvider;

  @ManyToOne(() => TradingStrategy, (s) => s.providerStrategies, { onDelete: 'CASCADE' })
  @JoinColumn()
  strategy: TradingStrategy;
}
