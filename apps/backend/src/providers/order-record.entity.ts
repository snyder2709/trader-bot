import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { OrderDirection, OrderStatus, ProviderName } from './types';

@Entity('order_records')
export class OrderRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  orderId: string;

  @Column()
  symbol: string;

  @Column({ type: 'enum', enum: ProviderName })
  provider: ProviderName;

  @Column({ type: 'enum', enum: OrderDirection })
  direction: OrderDirection;

  @Column('decimal', { precision: 20, scale: 8 })
  size: string;

  @Column('decimal', { precision: 20, scale: 8 })
  price: string;

  @Column({ type: 'enum', enum: OrderStatus })
  status: OrderStatus;

  @Column({ default: false })
  isPaper: boolean;

  @Column({ nullable: true })
  botConfigId: number;

  @CreateDateColumn()
  createdAt: Date;
}
