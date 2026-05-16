import { Controller, Get, Put, Body } from '@nestjs/common';

@Controller('settings')
export class SettingsController {
  private settings = {
    maxPositions: 10,
    dailyLossLimit: -5,
    maxLeverage: 3,
    marginType: 'ISOLATED',
    aiFilterEnabled: true,
    aiConfidenceThreshold: 0.6,
    allPaper: true,
  };

  /** Получить текущие настройки */
  @Get()
  getSettings() {
    return this.settings;
  }

  /** Сохранить настройки */
  @Put()
  saveSettings(@Body() body: Partial<typeof this.settings>) {
    this.settings = { ...this.settings, ...body };
    return this.settings;
  }
}
