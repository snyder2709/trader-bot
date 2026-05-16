import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BotConfig } from './bot-config.entity';

@Injectable()
export class BotConfigService {
  constructor(
    @InjectRepository(BotConfig)
    private readonly botConfigRepo: Repository<BotConfig>,
  ) {}

  /** Получить все активные конфигурации ботов */
  async getActiveBots(): Promise<BotConfig[]> {
    return this.botConfigRepo.find({ where: { isActive: true } });
  }

  /** Получить конфигурацию бота по ID */
  async getById(id: number): Promise<BotConfig | null> {
    return this.botConfigRepo.findOne({ where: { id } });
  }

  /** Создать нового бота */
  async create(data: Partial<BotConfig>): Promise<BotConfig> {
    const bot = this.botConfigRepo.create(data);
    return this.botConfigRepo.save(bot);
  }

  /** Обновить конфигурацию бота */
  async update(id: number, data: Partial<BotConfig>): Promise<BotConfig | null> {
    await this.botConfigRepo.update(id, data);
    return this.getById(id);
  }

  /** Остановить всех ботов */
  async stopAllBots(): Promise<void> {
    await this.botConfigRepo.update({}, { isActive: false });
  }

  /** Поставить всех ботов на паузу (paper mode) */
  async pauseAllBots(): Promise<void> {
    await this.botConfigRepo.update({}, { isPaper: true });
  }

  /** Получить Safe ботов */
  async getSafeBots(): Promise<BotConfig[]> {
    return this.botConfigRepo.find({ where: { isActive: true } });
  }
}
