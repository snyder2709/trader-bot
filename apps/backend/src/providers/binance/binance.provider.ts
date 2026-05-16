import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as ccxt from 'ccxt';
import Decimal from 'decimal.js';
import { IExchangeProvider } from '../exchange.interface';
import {
  OHLCV,
  Quote,
  Balance,
  Position,
  OrderParams,
  OrderResult,
  Order,
  Timeframe,
  ProviderFeature,
  ProviderName,
  OrderDirection,
  OrderStatus,
} from '../types';
import { RiskLimitError } from '../../common/exceptions';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderRecord } from '../order-record.entity';

const MAX_LEVERAGE = 5;

@Injectable()
export class BinanceProvider implements IExchangeProvider {
  readonly name = ProviderName.BINANCE;
  readonly title = 'Binance Futures';
  readonly description = 'Binance USDM бессрочные фьючерсы. Плечо до x5 ISOLATED. Только крипта.';
  private readonly logger = new Logger(BinanceProvider.name);
  private readonly exchange: ccxt.binanceusdm;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(OrderRecord)
    private readonly orderRecordRepo: Repository<OrderRecord>,
  ) {
    const isTestnet = this.configService.get<string>('BINANCE_TESTNET', 'true') === 'true';
    const apiKey = this.configService.get<string>('BINANCE_API_KEY', '');

    this.exchange = new ccxt.binanceusdm({
      apiKey,
      secret: this.configService.get<string>('BINANCE_SECRET_KEY', ''),
      options: {
        defaultType: 'future',
        testnet: isTestnet,
      },
    });

    if (isTestnet) {
      this.exchange.setSandboxMode(true);
    }

    this.logger.log(`Binance provider initialized (testnet: ${isTestnet})`);
  }

  /** Получить OHLCV свечи за период */
  async getCandles(symbol: string, timeframe: Timeframe, limit: number): Promise<OHLCV[]> {
    const ohlcvData = await this.exchange.fetchOHLCV(symbol, timeframe, undefined, limit);

    return ohlcvData.map(([timestamp, open, high, low, close, volume]) => ({
      timestamp: timestamp as number,
      open: new Decimal(open as number),
      high: new Decimal(high as number),
      low: new Decimal(low as number),
      close: new Decimal(close as number),
      volume: new Decimal(volume as number),
    }));
  }

  /** Получить текущую котировку символа */
  async getQuote(symbol: string): Promise<Quote> {
    const ticker = await this.exchange.fetchTicker(symbol);

    return {
      symbol,
      price: new Decimal(ticker.last ?? 0),
      bid: new Decimal(ticker.bid ?? 0),
      ask: new Decimal(ticker.ask ?? 0),
      volume: new Decimal(ticker.baseVolume ?? 0),
      timestamp: ticker.timestamp ?? Date.now(),
    };
  }

  /** Получить баланс торгового счёта */
  async getBalance(): Promise<Balance> {
    const balance = await this.exchange.fetchBalance();
    const usdt = balance['USDT'] ?? { total: 0, free: 0 };

    return {
      total: new Decimal(usdt.total ?? 0),
      available: new Decimal(usdt.free ?? 0),
      currency: 'USDT',
    };
  }

  /** Получить список открытых позиций */
  async getOpenPositions(): Promise<Position[]> {
    const positions = await this.exchange.fetchPositions();

    return positions
      .filter((p) => new Decimal(p.contracts ?? 0).greaterThan(0))
      .map((p) => ({
        symbol: p.symbol,
        direction: (p.side === 'long' ? OrderDirection.LONG : OrderDirection.SHORT),
        size: new Decimal(p.contracts ?? 0),
        entryPrice: new Decimal(p.entryPrice ?? 0),
        unrealizedPnl: new Decimal(p.unrealizedPnl ?? 0),
        leverage: p.leverage as number,
      }));
  }

  /** Выставить ордер на бирже или в paper mode (testnet) */
  async placeOrder(params: OrderParams): Promise<OrderResult> {
    const leverage = params.leverage ?? this.configService.get<number>('BINANCE_DEFAULT_LEVERAGE', 3);

    if (leverage > MAX_LEVERAGE) {
      throw new RiskLimitError(`Leverage ${leverage} exceeds maximum allowed ${MAX_LEVERAGE}`);
    }

    if (params.marginType === 'CROSS') {
      throw new RiskLimitError('CROSS margin is not allowed. Use ISOLATED only.');
    }

    // Логируем ордер ДО отправки на биржу
    const record = this.orderRecordRepo.create({
      orderId: `pending-${Date.now()}`,
      symbol: params.symbol,
      provider: ProviderName.BINANCE,
      direction: params.direction,
      size: params.size.toString(),
      price: '0',
      status: OrderStatus.PENDING,
      isPaper: params.isPaper ?? false,
    });
    await this.orderRecordRepo.save(record);

    await this.exchange.setLeverage(leverage, params.symbol);
    await this.exchange.setMarginMode('isolated', params.symbol);

    const side = params.direction === OrderDirection.LONG ? 'buy' : 'sell';
    const order = await this.exchange.createOrder(
      params.symbol,
      'market',
      side,
      params.size.toNumber(),
    );

    // Обновляем запись с реальными данными
    record.orderId = String(order.id);
    record.price = String(order.average ?? order.price ?? 0);
    record.status = OrderStatus.FILLED;
    await this.orderRecordRepo.save(record);

    return {
      orderId: String(order.id),
      symbol: params.symbol,
      direction: params.direction,
      size: params.size,
      price: new Decimal(order.average ?? order.price ?? 0),
      status: OrderStatus.FILLED,
      timestamp: order.timestamp ?? Date.now(),
    };
  }

  /** Отменить ордер по ID */
  async cancelOrder(orderId: string): Promise<void> {
    await this.exchange.cancelOrder(orderId);
  }

  /** Получить историю ордеров */
  async getOrderHistory(limit: number): Promise<Order[]> {
    const orders = await this.exchange.fetchOrders(undefined, undefined, limit);

    return orders.map((o) => ({
      id: String(o.id),
      symbol: o.symbol,
      direction: o.side === 'buy' ? OrderDirection.LONG : OrderDirection.SHORT,
      size: new Decimal(o.amount),
      entryPrice: new Decimal(o.average ?? o.price ?? 0),
      stopLoss: new Decimal(0),
      takeProfit: new Decimal(0),
      status: OrderStatus.FILLED,
      isPaper: false,
      createdAt: new Date(o.timestamp ?? Date.now()),
    }));
  }

  /** Получить текущий funding rate для символа */
  async getFundingRate(symbol: string): Promise<number> {
    const fundingRate = await this.exchange.fetchFundingRate(symbol);
    return fundingRate.fundingRate ?? 0;
  }

  /** Проверить что funding rate ниже лимита 0.1% */
  async checkFundingRateLimit(symbol: string): Promise<boolean> {
    const rate = await this.getFundingRate(symbol);
    return Math.abs(rate) < 0.001;
  }

  /** Проверить поддержку функции провайдером */
  supportsFeature(feature: ProviderFeature): boolean {
    switch (feature) {
      case ProviderFeature.FUTURES:
      case ProviderFeature.LEVERAGE:
      case ProviderFeature.SHORT:
        return true;
      case ProviderFeature.SPOT:
        return false;
      default:
        return false;
    }
  }
}
