import { Module } from '@nestjs/common';
import { DashboardGateway } from './dashboard.gateway';
import { PortfolioController } from './portfolio.controller';
import { SettingsController } from './settings.controller';
import { TradesController } from './trades.controller';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { ProvidersModule } from '../providers/providers.module';
import { RegistryModule } from '../registry/registry.module';

@Module({
  imports: [BotConfigModule, ProvidersModule, RegistryModule],
  providers: [DashboardGateway],
  controllers: [PortfolioController, SettingsController, TradesController],
})
export class DashboardModule {}
