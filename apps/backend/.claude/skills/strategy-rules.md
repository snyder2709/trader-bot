# Правила торговых стратегий

## Safe 1: MTF RSI-дивергенция (15m + 4H)
4H: EMA(200) вверх → allowLong, вниз → allowShort, пересечение < 10 свечей → noTrades
15m Лонг: RSI(14) < 35 + Volume > SMA(20)×1.5 + allowLong
15m Шорт: RSI(14) > 65 + Volume > SMA(20)×1.5 + allowShort
SL: ATR(14) × 2, TP: ATR(14) × 4, R:R = 1:2
Макс позиций: 3, Размер: 10% баланса, Дневной лимит: -3%
Провайдер: Tradernet

## Safe 2: Donchian Channel (15m)
Лонг: close > max(high, 20 свечей)
Шорт: close < min(low, 20 свечей)
SL: ATR(14) × 2, TP: ATR(14) × 4
Макс позиций: 2, Размер: 10% баланса
Провайдер: Tradernet или Binance спот

## Risky: Futures Breakout (15m, Binance Futures)
Уровень: max/min последних 20 свечей, протестирован 2+ раза
Лонг: close > level×1.002 + Volume > SMA(20)×2 + RSI 45-75 + цена > BB средней
Шорт: close < level×0.998 + Volume > SMA(20)×2 + RSI 25-55
SL: ATR(14) × 1.5, TP: ATR(14) × 3, R:R = 1:2
Leverage: x3 ISOLATED маржа (НИКОГДА не CROSS)
Макс позиций: 1, Размер: 5% futures кошелька
Фильтры: Funding Rate < 0.1%, ±15 мин от важных новостей
Force close: через 4 часа если нет TP/SL
Провайдер: ТОЛЬКО Binance
