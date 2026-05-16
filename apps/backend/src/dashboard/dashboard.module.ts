import { Module } from '@nestjs/common';
import { DashboardGateway } from './dashboard.gateway';
import { PortfolioController } from './portfolio.controller';
import { SettingsController } from './settings.controller';
import { TradesController } from './trades.controller';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { ProvidersModule } from '../providers/providers.module';

@Module({
  imports: [BotConfigModule, ProvidersModule],
  providers: [DashboardGateway],
  controllers: [PortfolioController, SettingsController, TradesController],
})
export class DashboardModule {}
