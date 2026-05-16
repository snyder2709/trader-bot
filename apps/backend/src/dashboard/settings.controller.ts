import { Controller, Get, Put, Body } from '@nestjs/common';
import { SettingsService } from '../registry/settings.service';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /** Получить все настройки из БД */
  @Get()
  getSettings() {
    return this.settingsService.getAll();
  }

  /** Сохранить настройки в БД */
  @Put()
  saveSettings(@Body() body: Record<string, unknown>) {
    return this.settingsService.setMany(body);
  }
}
