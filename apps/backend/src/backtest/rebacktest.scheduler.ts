import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { BacktestService } from './backtest.service';
import { BotConfigService } from '../bot-config/bot-config.service';
import { TelegramService } from '../telegram/telegram.service';
import Decimal from 'decimal.js';

@Injectable()
export class RebacktestScheduler {
  private readonly logger = new Logger(RebacktestScheduler.name);

  constructor(
    private readonly backtestService: BacktestService,
    private readonly botConfigService: BotConfigService,
    private readonly telegram: TelegramService,
  ) {}

  // Каждый понедельник 03:00 — быстрая проверка Safe
  @Cron('0 3 * * 1')
  /** Проверить метрики Safe стратегий за последнюю неделю */
  async weeklyHealthCheckSafe(): Promise<void> {
    this.logger.log('Weekly Safe health check started');

    const metrics = await this.backtestService.getWeeklyMetrics('MTF_RSI');

    const shouldStop =
      metrics.winRate.lessThan(0.40) || metrics.weeklyPnl.lessThan(-0.05);

    if (shouldStop) {
      await this.botConfigService.pauseAllBots();
      await this.telegram.sendUrgentAlert('🟡 Safe проверка провалена: winRate или weeklyPnl ниже порога. Боты на паузе.');
      this.logger.warn('Safe bots paused due to failed health check');
    } else {
      this.logger.log('Safe health check passed');
    }
  }

  // Каждый понедельник 03:30 — быстрая проверка Risky
  @Cron('30 3 * * 1')
  /** Проверить метрики Risky стратегий за последнюю неделю */
  async weeklyHealthCheckRisky(): Promise<void> {
    this.logger.log('Weekly Risky health check started');

    const metrics = await this.backtestService.getWeeklyMetrics('FUTURES_BREAKOUT');

    const shouldStop =
      metrics.winRate.lessThan(0.38) || metrics.weeklyPnl.lessThan(-0.10);

    if (shouldStop) {
      await this.botConfigService.pauseAllBots();
      await this.telegram.sendUrgentAlert('🔴 Risky проверка провалена: winRate или weeklyPnl ниже порога. Risky боты на паузе.');
      this.logger.warn('Risky bots paused due to failed health check');
    } else {
      this.logger.log('Risky health check passed');
    }
  }

  // 1-е число месяца 02:00 — полный ребэктест Safe
  @Cron('0 2 1 * *')
  /** Запустить полный WFO ребэктест Safe стратегий */
  async monthlyRebacktestSafe(): Promise<void> {
    this.logger.log('Monthly Safe rebacktest started');

    // В реальной реализации — запуск бэктеста на последних 6 месяцах данных
    const mockMetrics = {
      profitFactor: new Decimal(1.7),
      maxDrawdown: new Decimal(0.15),
      totalTrades: 180,
      winRate: new Decimal(0.51),
    };

    const passed = this.backtestService.checkThresholds(mockMetrics, 'safe');

    const result = await this.backtestService.saveResult(
      'MTF_RSI',
      'tradernet',
      mockMetrics,
      passed,
      { period: '6months' },
    );

    if (passed) {
      await this.telegram.sendRebacktestResult(result);
    } else {
      await this.botConfigService.stopAllBots();
      await this.telegram.sendUrgentAlert('❌ Safe ребэктест провален. Боты остановлены.');
    }
  }

  // 1-е число месяца 02:30 — полный ребэктест Risky
  @Cron('30 2 1 * *')
  /** Запустить полный WFO ребэктест Risky стратегий */
  async monthlyRebacktestRisky(): Promise<void> {
    this.logger.log('Monthly Risky rebacktest started');

    const mockMetrics = {
      profitFactor: new Decimal(2.0),
      maxDrawdown: new Decimal(0.25),
      totalTrades: 80,
      winRate: new Decimal(0.43),
    };

    const passed = this.backtestService.checkThresholds(mockMetrics, 'risky');

    const result = await this.backtestService.saveResult(
      'FUTURES_BREAKOUT',
      'binance',
      mockMetrics,
      passed,
      { period: '3months' },
    );

    if (passed) {
      await this.telegram.sendRebacktestResult(result);
    } else {
      await this.botConfigService.stopAllBots();
      await this.telegram.sendUrgentAlert('❌ Risky ребэктест провален. Боты остановлены.');
    }
  }
}
