import { Module } from '@nestjs/common';
import { DashboardGateway } from './dashboard.gateway';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { ProvidersModule } from '../providers/providers.module';

@Module({
  imports: [BotConfigModule, ProvidersModule],
  providers: [DashboardGateway],
})
export class DashboardModule {}
