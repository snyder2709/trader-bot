export interface TradernetCandleResponse {
  hloc: Array<[number, number, number, number, number, number]>; // [timestamp, open, high, low, close, volume]
  status: string;
}

export interface TradernetQuoteResponse {
  c: number;   // close/price
  b: number;   // bid
  a: number;   // ask
  v: number;   // volume
  t: number;   // timestamp
  s: string;   // symbol
}

export interface TradernetOrderResponse {
  id: string;
  status: string;
  price: number;
  qty: number;
  side: string;
}

export interface TradernetBalanceResponse {
  cash: number;
  total: number;
  currency: string;
}

export interface TradernetPositionResponse {
  ticker: string;
  qty: number;
  avgPrice: number;
  unrealizedPnl: number;
}

export interface TradernetApiRequest {
  cmd: string;
  params: Record<string, unknown>;
}
