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

export class TradernetMockProvider implements IExchangeProvider {
  readonly name = ProviderName.TRADERNET;
  readonly title = 'Freedom Broker (Mock)';
  readonly description = 'Мок-провайдер Tradernet для бэктестов и тестирования.';

  async getCandles(_symbol: string, _timeframe: Timeframe, limit: number): Promise<OHLCV[]> {
    const candles: OHLCV[] = [];
    let price = new Decimal(100);
    const now = Date.now();

    for (let i = 0; i < limit; i++) {
      const change = new Decimal(Math.random() * 4 - 2);
      price = price.plus(change);
      candles.push({
        timestamp: now - (limit - i) * 900000,
        open: price,
        high: price.plus(new Decimal(Math.random())),
        low: price.minus(new Decimal(Math.random())),
        close: price.plus(new Decimal(Math.random() * 2 - 1)),
        volume: new Decimal(1000 + Math.random() * 9000),
      });
    }

    return candles;
  }

  async getQuote(symbol: string): Promise<Quote> {
    return {
      symbol,
      price: new Decimal(185.5),
      bid: new Decimal(185.48),
      ask: new Decimal(185.52),
      volume: new Decimal(1000000),
      timestamp: Date.now(),
    };
  }

  async getBalance(): Promise<Balance> {
    return {
      total: new Decimal(10000),
      available: new Decimal(8000),
      currency: 'USD',
    };
  }

  async getOpenPositions(): Promise<Position[]> {
    return [];
  }

  async placeOrder(params: OrderParams): Promise<OrderResult> {
    return {
      orderId: `mock-${Date.now()}`,
      symbol: params.symbol,
      direction: params.direction,
      size: params.size,
      price: new Decimal(185.5),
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
    return feature === ProviderFeature.SPOT;
  }
}
