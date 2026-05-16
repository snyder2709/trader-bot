import { Controller, Get, Post, Put, Param, Body, ParseIntPipe } from '@nestjs/common';
import { BotConfigService } from './bot-config.service';
import { BotConfig } from './bot-config.entity';

@Controller('bots')
export class BotConfigController {
  constructor(private readonly botConfigService: BotConfigService) {}

  /** Получить все активные конфигурации ботов */
  @Get()
  getAll() {
    return this.botConfigService.getActiveBots();
  }

  /** Остановить всех ботов (KILL SWITCH) */
  @Post('kill-all')
  killAll() {
    return this.botConfigService.stopAllBots();
  }

  /** Создать нового бота */
  @Post()
  create(@Body() data: Partial<BotConfig>) {
    return this.botConfigService.create(data);
  }

  /** Получить конфигурацию бота по ID */
  @Get(':id')
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.botConfigService.getById(id);
  }

  /** Обновить конфигурацию бота */
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() data: Partial<BotConfig>) {
    return this.botConfigService.update(id, data);
  }
}
