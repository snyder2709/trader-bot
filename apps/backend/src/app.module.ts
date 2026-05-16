import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { ProvidersModule } from './providers/providers.module';
import { BotConfigModule } from './bot-config/bot-config.module';
import { StrategiesModule } from './strategies/strategies.module';
import { RiskModule } from './risk/risk.module';
import { AiFilterModule } from './ai-filter/ai-filter.module';
import { AiRiskAgentModule } from './ai-risk-agent/ai-risk-agent.module';
import { BacktestModule } from './backtest/backtest.module';
import { TelegramModule } from './telegram/telegram.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { RegistryModule } from './registry/registry.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true,
        logging: false,
      }),
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    ProvidersModule,
    BotConfigModule,
    StrategiesModule,
    RiskModule,
    AiFilterModule,
    AiRiskAgentModule,
    BacktestModule,
    TelegramModule,
    DashboardModule,
    RegistryModule,
  ],
})
export class AppModule {}
