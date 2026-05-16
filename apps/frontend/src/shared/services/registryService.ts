import { apiRequest } from '../composables/useApi'
import type { ExchangeProvider, TradingStrategy, TradingSymbol } from '../types'

/** Получить все активные провайдеры */
export function getProviders(): Promise<ExchangeProvider[]> {
  return apiRequest<ExchangeProvider[]>('/api/providers')
}

/** Получить стратегии для провайдера */
export function getStrategiesByProvider(code: string): Promise<TradingStrategy[]> {
  return apiRequest<TradingStrategy[]>(`/api/providers/${code}/strategies`)
}

/** Получить торговые символы провайдера */
export function getSymbolsByProvider(code: string): Promise<TradingSymbol[]> {
  return apiRequest<TradingSymbol[]>(`/api/providers/${code}/symbols`)
}

/** Получить дефолтные параметры стратегии */
export function getStrategyParams(code: string): Promise<Record<string, unknown>> {
  return apiRequest<Record<string, unknown>>(`/api/strategies/${code}/params`)
}

/** Получить все активные стратегии */
export function getAllStrategies(): Promise<TradingStrategy[]> {
  return apiRequest<TradingStrategy[]>('/api/strategies')
}
