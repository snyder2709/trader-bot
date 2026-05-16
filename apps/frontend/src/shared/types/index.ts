export interface ExchangeProvider {
  id: number
  code: string
  title: string
  description: string
  isActive: boolean
}

export interface TradingStrategy {
  id: number
  code: string
  title: string
  description: string
  riskLevel: 'safe' | 'risky'
  defaultParams: Record<string, unknown>
  isActive: boolean
}

export interface TradingSymbol {
  id: number
  code: string
  title: string
  description: string
  isActive: boolean
}

export interface BotConfig {
  id: number
  name: string
  symbol: string
  strategy: 'MTF_RSI' | 'DONCHIAN' | 'FUTURES_BREAKOUT'
  provider: 'tradernet' | 'binance'
  timeframeFast: string
  timeframeSlow: string
  capitalPct: number
  stopLossMult: number
  takeProfitMult: number
  rsiPeriod: number
  rsiOversold: number
  rsiOverbought: number
  emaPeriod: number
  atrPeriod: number
  donchianPeriod: number
  leverage: number
  marginType: 'ISOLATED' | 'CROSS'
  isPaper: boolean
  isActive: boolean
  shadowCompletedTrades: number
  shadowGateRequired: number
  createdAt: string
  updatedAt: string
}

export interface Position {
  symbol: string
  direction: 'LONG' | 'SHORT'
  size: number
  entryPrice: number
  unrealizedPnl: number
  leverage?: number
}

export interface Trade {
  id: string
  symbol: string
  direction: 'LONG' | 'SHORT'
  size: number
  entryPrice: number
  exitPrice?: number
  stopLoss: number
  takeProfit: number
  status: 'PENDING' | 'FILLED' | 'CANCELLED' | 'REJECTED'
  pnl?: number
  isPaper: boolean
  createdAt: string
  closedAt?: string
}

export interface BacktestResult {
  id: number
  strategy: string
  provider: string
  profitFactor: number
  maxDrawdown: number
  totalTrades: number
  winRate: number
  params: Record<string, unknown>
  passed: boolean
  createdAt: string
}

export interface PortfolioStats {
  totalBalance: number
  availableBalance: number
  dailyPnl: number
  weeklyPnl: number
  monthlyPnl: number
  openPositions: number
}
