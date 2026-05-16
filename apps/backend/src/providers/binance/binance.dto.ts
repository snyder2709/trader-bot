export interface BinanceFuturesPosition {
  symbol: string;
  positionAmt: string;
  entryPrice: string;
  unrealizedProfit: string;
  leverage: string;
  marginType: string;
}

export interface BinanceFundingRate {
  symbol: string;
  fundingRate: string;
  fundingTime: number;
}

export interface BinanceOrderResponse {
  orderId: number;
  symbol: string;
  status: string;
  price: string;
  origQty: string;
  side: string;
  type: string;
  time: number;
}
