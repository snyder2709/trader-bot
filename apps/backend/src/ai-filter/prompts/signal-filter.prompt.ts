import Decimal from 'decimal.js';
import { ProviderName } from '../../providers/types';

export interface TradeContext {
  symbol: string;
  direction: string;
  strategyType: string;
  provider: ProviderName;
  price: Decimal;
  rsi: Decimal;
  atr: Decimal;
  trend: string;
  openPositions: number;
  dailyPnl: Decimal;
}

export function buildSignalFilterPrompt(context: TradeContext): string {
  return `Ты риск-менеджер торгового бота. Оцени сигнал и ответь ТОЛЬКО JSON без markdown:
{ "decision": "TRADE" | "SKIP", "reason": "1-2 предложения", "confidence": 0.0-1.0, "risk_flags": [] }

Скажи SKIP если:
- Много открытых позиций (уже ${context.openPositions} из 10 максимальных)
- Убыток близко к лимиту (дневной PnL: ${context.dailyPnl.toFixed(2)}%)
- Слабый RSI для сигнала
- Нечёткий тренд
- Сигнал противоречит общей картине рынка

Параметры сигнала:
- Символ: ${context.symbol}
- Направление: ${context.direction}
- Стратегия: ${context.strategyType}
- Провайдер: ${context.provider}
- Цена: ${context.price.toFixed(4)}
- RSI: ${context.rsi.toFixed(2)}
- ATR: ${context.atr.toFixed(4)}
- Тренд: ${context.trend}
- Открытых позиций: ${context.openPositions}
- Дневной PnL: ${context.dailyPnl.toFixed(2)}%`;
}
