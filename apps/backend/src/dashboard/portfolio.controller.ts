import { Controller, Get } from '@nestjs/common';
import { ExchangeFactory } from '../providers/exchange.factory';
import { BotConfigService } from '../bot-config/bot-config.service';
import { ProviderName } from '../providers/types';

@Controller('portfolio')
export class PortfolioController {
  constructor(
    private readonly exchangeFactory: ExchangeFactory,
    private readonly botConfigService: BotConfigService,
  ) {}

  /** Получить сводную статистику портфеля */
  @Get('stats')
  async getStats() {
    return {
      totalBalance: 0,
      availableBalance: 0,
      dailyPnl: 0,
      weeklyPnl: 0,
      monthlyPnl: 0,
      openPositions: 0,
    };
  }

  /** Получить список открытых позиций по всем провайдерам */
  @Get('positions')
  async getPositions() {
    return [];
  }
}
