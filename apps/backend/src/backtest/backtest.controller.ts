import { Controller, Get, Query } from '@nestjs/common';
import { BacktestService } from './backtest.service';

@Controller('backtest')
export class BacktestController {
  constructor(private readonly backtestService: BacktestService) {}

  /** Получить историю бэктестов */
  @Get('history')
  getHistory(
    @Query('strategy') strategy?: string,
    @Query('limit') limit?: string,
  ) {
    return this.backtestService.getHistory(strategy, limit ? parseInt(limit, 10) : 10);
  }
}
