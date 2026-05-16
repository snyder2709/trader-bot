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

export class BinanceMockProvider implements IExchangeProvider {
  readonly name = ProviderName.BINANCE;
  readonly title = 'Binance Futures (Mock)';
  readonly description = 'Мок-провайдер Binance для бэктестов и тестирования.';

  async getCandles(_symbol: string, _timeframe: Timeframe, limit: number): Promise<OHLCV[]> {
    const candles: OHLCV[] = [];
    let price = new Decimal(45000);
    const now = Date.now();

    for (let i = 0; i < limit; i++) {
      const change = new Decimal(Math.random() * 1000 - 500);
      price = price.plus(change);
      candles.push({
        timestamp: now - (limit - i) * 900000,
        open: price,
        high: price.plus(new Decimal(Math.random() * 200)),
        low: price.minus(new Decimal(Math.random() * 200)),
        close: price.plus(new Decimal(Math.random() * 400 - 200)),
        volume: new Decimal(100 + Math.random() * 900),
      });
    }

    return candles;
  }

  async getQuote(symbol: string): Promise<Quote> {
    return {
      symbol,
      price: new Decimal(45000),
      bid: new Decimal(44999),
      ask: new Decimal(45001),
      volume: new Decimal(1000),
      timestamp: Date.now(),
    };
  }

  async getBalance(): Promise<Balance> {
    return {
      total: new Decimal(10000),
      available: new Decimal(9000),
      currency: 'USDT',
    };
  }

  async getOpenPositions(): Promise<Position[]> {
    return [];
  }

  async placeOrder(params: OrderParams): Promise<OrderResult> {
    return {
      orderId: `mock-binance-${Date.now()}`,
      symbol: params.symbol,
      direction: params.direction,
      size: params.size,
      price: new Decimal(45000),
      status: OrderStatus.FILLED,
      timestamp: Date.now(),
    };
  }

  async cancelOrder(_orderId: string): Promise<void> {
    return;
  }

  async getOrderHistory(_limit: number): Promise<Order[]> {
    return [];
  }

  supportsFeature(feature: ProviderFeature): boolean {
    return [ProviderFeature.FUTURES, ProviderFeature.LEVERAGE, ProviderFeature.SHORT].includes(feature);
  }
}
