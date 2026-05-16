import { Module } from '@nestjs/common';
import { AgnoRiskService } from './agno-risk.service';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { TelegramModule } from '../telegram/telegram.module';

@Module({
  imports: [BotConfigModule, TelegramModule],
  providers: [AgnoRiskService],
  exports: [AgnoRiskService],
})
export class AiRiskAgentModule {}
