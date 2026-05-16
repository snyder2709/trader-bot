import { Module } from '@nestjs/common';
import { MtfRsiStrategy } from './safe/mtf-rsi.strategy';
import { DonchianStrategy } from './safe/donchian.strategy';
import { FuturesBreakoutStrategy } from './risky/futures-breakout.strategy';
import { IndicatorsModule } from '../indicators/indicators.module';
import { ProvidersModule } from '../providers/providers.module';
import { StrategyEngine } from './strategy.engine';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { RiskModule } from '../risk/risk.module';
import { AiFilterModule } from '../ai-filter/ai-filter.module';
import { TelegramModule } from '../telegram/telegram.module';

@Module({
  imports: [IndicatorsModule, ProvidersModule, BotConfigModule, RiskModule, AiFilterModule, TelegramModule],
  providers: [MtfRsiStrategy, DonchianStrategy, FuturesBreakoutStrategy, StrategyEngine],
  exports: [MtfRsiStrategy, DonchianStrategy, FuturesBreakoutStrategy, StrategyEngine],
})
export class StrategiesModule {}
