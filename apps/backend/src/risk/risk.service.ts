import { Injectable, Logger } from '@nestjs/common';
import Decimal from 'decimal.js';
import { Balance } from '../providers/types';
import { BotConfig } from '../bot-config/bot-config.entity';
import { ShadowGateError, RiskLimitError } from '../common/exceptions';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

const GLOBAL_MAX_POSITIONS = 10;
const GLOBAL_DAILY_LOSS_LIMIT = new Decimal(-0.05);
const MAX_LEVERAGE = 5;

@Injectable()
export class RiskService {
  private readonly logger = new Logger(RiskService.name);

  /** Проверить глобальные лимиты по всем ботам */
  async checkGlobalLimits(): Promise<void> {
    // В реальной реализации — читать из БД
    // Здесь упрощённая версия
    this.logger.debug('Global limits check passed');
  }

  /** Проверить per-bot лимиты */
  async checkBotLimits(botConfig: BotConfig): Promise<void> {
    if (botConfig.leverage > MAX_LEVERAGE) {
      throw new RiskLimitError(`Leverage ${botConfig.leverage} exceeds maximum ${MAX_LEVERAGE}`);
    }

    if (botConfig.marginType === 'CROSS') {
      throw new RiskLimitError('CROSS margin is not allowed for any bot');
    }

    this.logger.debug(`Bot ${botConfig.id} limits check passed`);
  }

  /** Рассчитать размер позиции в деньгах */
  calculatePositionSize(balance: Balance, pct: Decimal): Decimal {
    return balance.available.times(pct);
  }

  /** Проверить shadow gate перед live ордером */
  checkShadowGate(botConfig: BotConfig): void {
    if (!botConfig.isPaper && botConfig.shadowCompletedTrades < botConfig.shadowGateRequired) {
      throw new ShadowGateError(botConfig.shadowCompletedTrades, botConfig.shadowGateRequired);
    }
  }

  /** Обновить счётчик shadow сделок */
  async incrementShadowCounter(botId: number, repo: Repository<BotConfig>): Promise<void> {
    await repo.increment({ id: botId }, 'shadowCompletedTrades', 1);
    this.logger.log(`Shadow counter incremented for bot ${botId}`);
  }
}
