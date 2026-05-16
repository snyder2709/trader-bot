import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('ai_filter_logs')
export class AiFilterLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  symbol: string;

  @Column()
  direction: string;

  @Column()
  decision: 'TRADE' | 'SKIP';

  @Column({ nullable: true })
  reason: string;

  @Column('decimal', { precision: 4, scale: 3, nullable: true })
  confidence: string;

  @Column('jsonb', { nullable: true })
  riskFlags: string[];

  @Column({ nullable: true })
  tokensUsed: number;

  @Column({ nullable: true })
  latencyMs: number;

  @CreateDateColumn()
  createdAt: Date;
}
