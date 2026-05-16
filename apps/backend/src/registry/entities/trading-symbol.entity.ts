import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ExchangeProvider } from './exchange-provider.entity';

@Entity('trading_symbols')
export class TradingSymbol {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  code: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => ExchangeProvider, (p) => p.symbols, { onDelete: 'CASCADE' })
  @JoinColumn()
  provider: ExchangeProvider;

  @CreateDateColumn()
  createdAt: Date;
}
