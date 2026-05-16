import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExchangeFactory, TRADERNET_PROVIDER, BINANCE_PROVIDER } from './exchange.factory';
import { TradernetProvider } from './tradernet/tradernet.provider';
import { BinanceProvider } from './binance/binance.provider';
import { PaperTradeService } from './tradernet/paper-trade.service';
import { PaperPosition } from './tradernet/paper-position.entity';
import { OrderRecord } from './order-record.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaperPosition, OrderRecord])],
  providers: [
    PaperTradeService,
    TradernetProvider,
    BinanceProvider,
    {
      provide: TRADERNET_PROVIDER,
      useExisting: TradernetProvider,
    },
    {
      provide: BINANCE_PROVIDER,
      useExisting: BinanceProvider,
    },
    ExchangeFactory,
  ],
  exports: [ExchangeFactory, PaperTradeService, TRADERNET_PROVIDER, BINANCE_PROVIDER],
})
export class ProvidersModule {}
