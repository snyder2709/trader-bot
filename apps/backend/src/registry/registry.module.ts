import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExchangeProvider } from './entities/exchange-provider.entity';
import { TradingStrategy } from './entities/trading-strategy.entity';
import { ProviderStrategy } from './entities/provider-strategy.entity';
import { TradingSymbol } from './entities/trading-symbol.entity';
import { AppSetting } from './entities/app-setting.entity';
import { RegistryService } from './registry.service';
import { RegistryController } from './registry.controller';
import { SettingsService } from './settings.service';
import { ProvidersModule } from '../providers/providers.module';
import { MtfRsiStrategy } from '../strategies/safe/mtf-rsi.strategy';
import { DonchianStrategy } from '../strategies/safe/donchian.strategy';
import { FuturesBreakoutStrategy } from '../strategies/risky/futures-breakout.strategy';
import { IndicatorsModule } from '../indicators/indicators.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ExchangeProvider, TradingStrategy, ProviderStrategy, TradingSymbol, AppSetting,
    ]),
    ProvidersModule,
    IndicatorsModule,
  ],
  providers: [
    RegistryService,
    SettingsService,
    MtfRsiStrategy,
    DonchianStrategy,
    FuturesBreakoutStrategy,
    {
      provide: 'STRATEGY_LIST',
      useFactory: (mtf: MtfRsiStrategy, don: DonchianStrategy, fb: FuturesBreakoutStrategy) => [mtf, don, fb],
      inject: [MtfRsiStrategy, DonchianStrategy, FuturesBreakoutStrategy],
    },
  ],
  controllers: [RegistryController],
  exports: [RegistryService, SettingsService],
})
export class RegistryModule {}
