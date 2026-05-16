# Trading Bot — правила для Claude Code v3.0

## Проект
Монорепо: apps/backend (NestJS) + apps/frontend (Vue 3 SPA).
Торговый бот: Freedom Broker (Tradernet) + Binance Futures.
Стратегии: MTF RSI, Donchian Channel (Safe), Futures Breakout (Risky).

## Критические правила безопасности
- НИКОГДА не коммитить .env файлы
- НИКОГДА не логировать API ключи (BINANCE_SECRET_KEY, TRADERNET_PRIVATE_KEY, ANTHROPIC_API_KEY)
- НИКОГДА не включать isPaper=false без явного подтверждения пользователя
- НИКОГДА не устанавливать leverage > 5 (жёсткий лимит в коде, не в конфиге)
- Все финансовые расчёты — только через decimal.js, НИКОГДА не float

## Backend правила (NestJS)
- Бизнес-логика только в Service, Controller — только роутинг и валидация DTO
- Все входящие данные через DTO с class-validator декораторами
- Конфигурация только через ConfigService, не process.env напрямую
- Провайдеры только через IExchangeProvider интерфейс (не импортировать напрямую)
- Каждый ордер логировать в БД ДО отправки на биржу
- При изменении strategy/ — только после прохождения backtest
- Комментарий к методу отвечает на вопрос "что сделать": /** Получить свечи за период */
- Типы: strict TypeScript, никаких any

## Frontend правила (Vue 3)
- Структура директорий: LIFT (Locate, Identify, Flat, Try DRY)
- Архитектура: feature-based (src/features/dashboard/, src/features/bots/, ...)
- Прежде чем писать свой composable — проверить есть ли в @vueuse/core
- WebSocket: useWebSocket из @vueuse/core
- HTTP: useFetch из @vueuse/core, свой клиент с обработкой ошибок через n-message
- Компоненты именовать PascalCase, composables — use префикс
- SOLID: Single Responsibility — один компонент = одна ответственность
- Pinia использовать только при необходимости глобального состояния
- UI: только Naive UI компоненты, не писать свой CSS если есть n-* компонент

## Shadow Mode (обязательно перед live)
- Каждый бот проходит shadow gate: 50 сделок в тени до включения live
- shadowCompletedTrades отслеживается в bot_configs таблице
- При isPaper=false И shadowCompletedTrades < 50 → выбросить ошибку

## Структура коммитов
feat: добавить новый провайдер
fix: исправить расчёт ATR
test: добавить тесты для риск-менеджмента
chore: обновить зависимости
