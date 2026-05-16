import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppSetting } from './entities/app-setting.entity';

const DEFAULTS: Record<string, { value: unknown; description: string }> = {
  'ai.filterEnabled':        { value: true,                    description: 'Включить AI Signal Filter' },
  'ai.model':                { value: 'claude-haiku-4-5-20251001', description: 'Модель Claude для AI фильтра' },
  'ai.confidenceThreshold':  { value: 0.6,                    description: 'Минимальный порог confidence AI фильтра' },
  'risk.maxPositions':       { value: 10,                      description: 'Максимальное число открытых позиций глобально' },
  'risk.dailyLossLimit':     { value: -0.05,                   description: 'Дневной лимит убытка (доля от баланса)' },
  'risk.maxLeverage':        { value: 3,                       description: 'Максимальное плечо (не более 5)' },
  'risk.defaultMarginType':  { value: 'ISOLATED',              description: 'Тип маржи по умолчанию' },
  'trading.paperMode':       { value: true,                    description: 'Глобальный paper mode для всех ботов' },
};

@Injectable()
export class SettingsService implements OnModuleInit {
  constructor(
    @InjectRepository(AppSetting)
    private readonly settingRepo: Repository<AppSetting>,
  ) {}

  /** Записать дефолтные настройки при старте если их нет */
  async onModuleInit() {
    for (const [key, { value, description }] of Object.entries(DEFAULTS)) {
      const exists = await this.settingRepo.findOne({ where: { key } });
      if (!exists) {
        await this.settingRepo.save(this.settingRepo.create({ key, value, description }));
      }
    }
  }

  /** Получить значение настройки по ключу */
  async get<T>(key: string): Promise<T> {
    const setting = await this.settingRepo.findOne({ where: { key } });
    if (!setting) {
      const def = DEFAULTS[key];
      return (def?.value ?? null) as T;
    }
    return setting.value as T;
  }

  /** Сохранить значение настройки */
  async set(key: string, value: unknown): Promise<void> {
    const existing = await this.settingRepo.findOne({ where: { key } });
    if (existing) {
      existing.value = value;
      await this.settingRepo.save(existing);
    } else {
      await this.settingRepo.save(
        this.settingRepo.create({ key, value, description: DEFAULTS[key]?.description }),
      );
    }
  }

  /** Получить все настройки как плоский объект */
  async getAll(): Promise<Record<string, unknown>> {
    const rows = await this.settingRepo.find();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  /** Обновить несколько настроек */
  async setMany(data: Record<string, unknown>): Promise<void> {
    for (const [key, value] of Object.entries(data)) {
      await this.set(key, value);
    }
  }
}
