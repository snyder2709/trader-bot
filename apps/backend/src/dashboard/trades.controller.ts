import { Controller, Get, Query } from '@nestjs/common';

@Controller('trades')
export class TradesController {
  /** Получить историю сделок с фильтрами */
  @Get()
  getTrades(
    @Query('symbol') symbol?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    // Заглушка — в реальной реализации читать из order_records
    return [];
  }
}
