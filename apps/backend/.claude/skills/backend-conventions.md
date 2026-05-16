# Backend соглашения (NestJS)

## Архитектура
Controller: только роутинг + валидация DTO, никакой логики
Service: вся бизнес-логика
Repository: работа с БД через TypeORM

## Комментарии к методам
/** Получить все активные конфигурации ботов */
/** Выставить ордер на покупку через провайдера */
/** Рассчитать размер позиции по риску */

## Типы
strict TypeScript, никаких any
Финансы: только Decimal из decimal.js
Провайдеры: только через IExchangeProvider интерфейс
Стратегии: только через IStrategy интерфейс

## Ошибки
Кастомные exception классы для бизнес-ошибок:
ShadowGateError, ProviderMismatchError, RiskLimitError
