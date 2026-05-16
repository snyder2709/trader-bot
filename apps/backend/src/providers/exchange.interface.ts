import { OHLCV, Quote, Balance, Position, OrderParams, OrderResult, Order, Timeframe, ProviderFeature, ProviderName } from './types';

export interface IExchangeProvider {
  readonly name: ProviderName;
  readonly title: string;
  readonly description: string;
  /** Получить OHLCV свечи за период */
  getCandles(symbol: string, timeframe: Timeframe, limit: number): Promise<OHLCV[]>;
  /** Получить текущую котировку символа */
  getQuote(symbol: string): Promise<Quote>;
  /** Получить баланс торгового счёта */
  getBalance(): Promise<Balance>;
  /** Получить список открытых позиций */
  getOpenPositions(): Promise<Position[]>;
  /** Выставить ордер на бирже или в paper mode */
  placeOrder(params: OrderParams): Promise<OrderResult>;
  /** Отменить ордер по ID */
  cancelOrder(orderId: string): Promise<void>;
  /** Получить историю ордеров */
  getOrderHistory(limit: number): Promise<Order[]>;
  /** Проверить поддержку функции провайдером */
  supportsFeature(feature: ProviderFeature): boolean;
}
