import Decimal from 'decimal.js';

export enum ProviderName {
  TRADERNET = 'tradernet',
  BINANCE = 'binance',
}

export enum Timeframe {
  ONE_MINUTE = '1m',
  FIVE_MINUTES = '5m',
  FIFTEEN_MINUTES = '15m',
  ONE_HOUR = '1h',
  FOUR_HOURS = '4h',
  ONE_DAY = '1d',
}

export enum ProviderFeature {
  FUTURES = 'futures',
  LEVERAGE = 'leverage',
  SHORT = 'short',
  SPOT = 'spot',
}

export enum OrderDirection {
  LONG = 'LONG',
  SHORT = 'SHORT',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  FILLED = 'FILLED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED',
}

export interface OHLCV {
  timestamp: number;
  open: Decimal;
  high: Decimal;
  low: Decimal;
  close: Decimal;
  volume: Decimal;
}

export interface Quote {
  symbol: string;
  price: Decimal;
  bid: Decimal;
  ask: Decimal;
  volume: Decimal;
  timestamp: number;
}

export interface Balance {
  total: Decimal;
  available: Decimal;
  currency: string;
}

export interface Position {
  symbol: string;
  direction: OrderDirection;
  size: Decimal;
  entryPrice: Decimal;
  unrealizedPnl: Decimal;
  leverage?: number;
}

export interface OrderParams {
  symbol: string;
  direction: OrderDirection;
  size: Decimal;
  stopLoss: Decimal;
  takeProfit: Decimal;
  leverage?: number;
  marginType?: 'ISOLATED' | 'CROSS';
  isPaper?: boolean;
}

export interface OrderResult {
  orderId: string;
  symbol: string;
  direction: OrderDirection;
  size: Decimal;
  price: Decimal;
  status: OrderStatus;
  timestamp: number;
}

export interface Order {
  id: string;
  symbol: string;
  direction: OrderDirection;
  size: Decimal;
  entryPrice: Decimal;
  exitPrice?: Decimal;
  stopLoss: Decimal;
  takeProfit: Decimal;
  status: OrderStatus;
  pnl?: Decimal;
  isPaper: boolean;
  createdAt: Date;
  closedAt?: Date;
}
