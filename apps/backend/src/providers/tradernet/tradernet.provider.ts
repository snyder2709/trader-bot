import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Decimal from 'decimal.js';
import * as CryptoJS from 'crypto-js';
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
import { PaperTradeService } from './paper-trade.service';

@Injectable()
export class TradernetProvider implements IExchangeProvider {
  readonly name = ProviderName.TRADERNET;
  readonly title = 'Freedom Broker (Tradernet)';
  readonly description = 'Брокер Freedom Finance. Акции KASE и US рынков. Только спот, без плеча.';
  private readonly baseUrl: string;
  private readonly publicKey: string;
  private readonly privateKey: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly paperTradeService: PaperTradeService,
  ) {
    this.baseUrl = this.configService.get<string>('TRADERNET_BASE_URL', 'https://tradernet.com/api');
    this.publicKey = this.configService.get<string>('TRADERNET_PUBLIC_KEY', '');
    this.privateKey = this.configService.get<string>('TRADERNET_PRIVATE_KEY', '');
  }

  /** Создать HMAC-SHA256 подпись для запроса */
  private createSignature(params: Record<string, unknown>): string {
    const nonce = Date.now().toString();
    const message = this.publicKey + nonce + JSON.stringify(params);
    return CryptoJS.HmacSHA256(message, this.privateKey).toString();
  }

  /** Выполнить запрос к Tradernet API */
  private async apiRequest<T>(cmd: string, params: Record<string, unknown> = {}): Promise<T> {
    const nonce = Date.now().toString();
    const signature = this.createSignature(params);

    const response = await fetch(`${this.baseUrl}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cmd,
        params,
        pub_key: this.publicKey,
        nonce,
        sign: signature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Tradernet API error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<T>;
  }

  /** Получить OHLCV свечи за период */
  async getCandles(symbol: string, timeframe: Timeframe, limit: number): Promise<OHLCV[]> {
    const data = await this.apiRequest<{ hloc: Array<[number, number, number, number, number, number]> }>(
      'getHloc',
      { ticker: symbol, tf: timeframe, count: limit },
    );

    return (data.hloc || []).map(([timestamp, open, high, low, close, volume]) => ({
      timestamp,
      open: new Decimal(open),
      high: new Decimal(high),
      low: new Decimal(low),
      close: new Decimal(close),
      volume: new Decimal(volume),
    }));
  }

  /** Получить текущую котировку символа */
  async getQuote(symbol: string): Promise<Quote> {
    const data = await this.apiRequest<{ c: number; b: number; a: number; v: number; t: number }>(
      'getQuote',
      { ticker: symbol },
    );

    return {
      symbol,
      price: new Decimal(data.c),
      bid: new Decimal(data.b),
      ask: new Decimal(data.a),
      volume: new Decimal(data.v),
      timestamp: data.t,
    };
  }

  /** Получить баланс торгового счёта */
  async getBalance(): Promise<Balance> {
    const data = await this.apiRequest<{ cash: number; total: number; currency: string }>(
      'getBalance',
      {},
    );

    return {
      total: new Decimal(data.total),
      available: new Decimal(data.cash),
      currency: data.currency || 'USD',
    };
  }

  /** Получить список открытых позиций */
  async getOpenPositions(): Promise<Position[]> {
    const data = await this.apiRequest<Array<{ ticker: string; qty: number; avgPrice: number; unrealizedPnl: number }>>(
      'getPositions',
      {},
    );

    return (data || []).map((p) => ({
      symbol: p.ticker,
      direction: p.qty > 0 ? OrderDirection.LONG : OrderDirection.SHORT,
      size: new Decimal(Math.abs(p.qty)),
      entryPrice: new Decimal(p.avgPrice),
      unrealizedPnl: new Decimal(p.unrealizedPnl),
    }));
  }

  /** Выставить ордер на бирже или в paper mode */
  async placeOrder(params: OrderParams): Promise<OrderResult> {
    if (params.isPaper) {
      const quote = await this.getQuote(params.symbol);
      return this.paperTradeService.simulateOrder(params, quote.price);
    }

    const data = await this.apiRequest<{ id: string; price: number; status: string }>(
      'placeOrder',
      {
        ticker: params.symbol,
        action: params.direction === OrderDirection.LONG ? 'buy' : 'sell',
        qty: params.size.toNumber(),
      },
    );

    return {
      orderId: data.id,
      symbol: params.symbol,
      direction: params.direction,
      size: params.size,
      price: new Decimal(data.price),
      status: OrderStatus.FILLED,
      timestamp: Date.now(),
    };
  }

  /** Отменить ордер по ID */
  async cancelOrder(orderId: string): Promise<void> {
    await this.apiRequest('cancelOrder', { orderId });
  }

  /** Получить историю ордеров */
  async getOrderHistory(limit: number): Promise<Order[]> {
    const data = await this.apiRequest<Array<{ id: string; ticker: string; qty: number; avgPrice: number; status: string; createdAt: string }>>(
      'getOrderHistory',
      { limit },
    );

    return (data || []).map((o) => ({
      id: o.id,
      symbol: o.ticker,
      direction: o.qty > 0 ? OrderDirection.LONG : OrderDirection.SHORT,
      size: new Decimal(Math.abs(o.qty)),
      entryPrice: new Decimal(o.avgPrice),
      stopLoss: new Decimal(0),
      takeProfit: new Decimal(0),
      status: OrderStatus.FILLED,
      isPaper: false,
      createdAt: new Date(o.createdAt),
    }));
  }

  /** Проверить поддержку функции провайдером */
  supportsFeature(feature: ProviderFeature): boolean {
    switch (feature) {
      case ProviderFeature.SPOT:
        return true;
      case ProviderFeature.FUTURES:
      case ProviderFeature.LEVERAGE:
      case ProviderFeature.SHORT:
        return false;
      default:
        return false;
    }
  }
}
