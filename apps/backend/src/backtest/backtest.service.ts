import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Decimal from 'decimal.js';
import { BacktestResult } from './backtest-result.entity';

export interface BacktestMetrics {
  profitFactor: Decimal;
  maxDrawdown: Decimal;
  totalTrades: number;
  winRate: Decimal;
  sharpeRatio?: Decimal;
}

export interface BacktestThresholds {
  minProfitFactor: number;
  maxDrawdown: number;
  minTrades: number;
  minWinRate: number;
}

const SAFE_THRESHOLDS: BacktestThresholds = {
  minProfitFactor: 1.5,
  maxDrawdown: 0.2,
  minTrades: 100,
  minWinRate: 0.45,
};

const RISKY_THRESHOLDS: BacktestThresholds = {
  minProfitFactor: 1.8,
  maxDrawdown: 0.35,
  minTrades: 50,
  minWinRate: 0.40,
};

@Injectable()
export class BacktestService {
  private readonly logger = new Logger(BacktestService.name);

  constructor(
    @InjectRepository(BacktestResult)
    private readonly backtestResultRepo: Repository<BacktestResult>,
  ) {}

  /** Проверить метрики бэктеста по порогам стратегии */
  checkThresholds(metrics: BacktestMetrics, strategyType: 'safe' | 'risky'): boolean {
    const thresholds = strategyType === 'safe' ? SAFE_THRESHOLDS : RISKY_THRESHOLDS;

    return (
      metrics.profitFactor.greaterThan(thresholds.minProfitFactor) &&
      metrics.maxDrawdown.lessThan(thresholds.maxDrawdown) &&
      metrics.totalTrades >= thresholds.minTrades &&
      metrics.winRate.greaterThan(thresholds.minWinRate)
    );
  }

  /** Сохранить результат бэктеста */
  async saveResult(
    strategy: string,
    provider: string,
    metrics: BacktestMetrics,
    passed: boolean,
    params?: Record<string, unknown>,
  ): Promise<BacktestResult> {
    const result = this.backtestResultRepo.create({
      strategy,
      provider,
      profitFactor: metrics.profitFactor.toString(),
      maxDrawdown: metrics.maxDrawdown.toString(),
      totalTrades: metrics.totalTrades,
      winRate: metrics.winRate.toString(),
      params: params ?? {},
      passed,
    });

    return this.backtestResultRepo.save(result);
  }

  /** Получить историю бэктестов */
  async getHistory(strategy?: string, limit = 10): Promise<BacktestResult[]> {
    const query = this.backtestResultRepo.createQueryBuilder('br')
      .orderBy('br.createdAt', 'DESC')
      .take(limit);

    if (strategy) {
      query.where('br.strategy = :strategy', { strategy });
    }

    return query.getMany();
  }

  /** Получить последний успешный бэктест для стратегии */
  async getLastPassed(strategy: string): Promise<BacktestResult | null> {
    return this.backtestResultRepo.findOne({
      where: { strategy, passed: true },
      order: { createdAt: 'DESC' },
    });
  }

  /** Получить недельные метрики из истории (упрощённая реализация) */
  async getWeeklyMetrics(strategyPrefix: string): Promise<{ winRate: Decimal; weeklyPnl: Decimal }> {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const results = await this.backtestResultRepo
      .createQueryBuilder('br')
      .where('br.strategy LIKE :prefix', { prefix: `${strategyPrefix}%` })
      .andWhere('br.createdAt >= :date', { date: oneWeekAgo })
      .getMany();

    if (results.length === 0) {
      return { winRate: new Decimal(0.5), weeklyPnl: new Decimal(0) };
    }

    const avgWinRate = results.reduce(
      (acc, r) => acc.plus(new Decimal(r.winRate)),
      new Decimal(0),
    ).dividedBy(results.length);

    return {
      winRate: avgWinRate,
      weeklyPnl: new Decimal(0),
    };
  }
}
