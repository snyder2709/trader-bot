import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { OrderDirection } from '../types';

@Entity('paper_positions')
export class PaperPosition {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  symbol: string;

  @Column({ type: 'enum', enum: OrderDirection })
  direction: OrderDirection;

  @Column('decimal', { precision: 20, scale: 8 })
  size: string;

  @Column('decimal', { precision: 20, scale: 8 })
  entryPrice: string;

  @Column('decimal', { precision: 20, scale: 8 })
  stopLoss: string;

  @Column('decimal', { precision: 20, scale: 8 })
  takeProfit: string;

  @Column({ nullable: true })
  botConfigId: number;

  @Column({ default: true })
  isOpen: boolean;

  @Column('decimal', { precision: 20, scale: 8, nullable: true })
  exitPrice: string;

  @Column('decimal', { precision: 20, scale: 8, nullable: true })
  realizedPnl: string;

  @CreateDateColumn()
  openedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
