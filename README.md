# Trading Bot

Монорепо: NestJS backend + Vue 3 SPA frontend.
Стратегии: MTF RSI (Safe) + Futures Breakout (Risky) + Donchian Channel.
Провайдеры: Tradernet (Freedom Broker) + Binance Futures.
AI слой: Claude Haiku 4.5 (Signal Filter + Risk Agent).

## Установка

```bash
# Backend
cd apps/backend && npm install

# Frontend
cd apps/frontend && npm install
```

## Запуск (разработка)

```bash
# PostgreSQL
docker-compose up -d postgres

# Backend
cd apps/backend && npm run start:dev

# Frontend (новый терминал)
cd apps/frontend && npm run dev
```

## Переменные окружения

Скопировать `.env.example` → `.env` и заполнить ключи.

## Бэктест

```bash
cd apps/backend
npm run backtest:all
```

## Docker (production)

```bash
cp .env.example .env.prod
# Заполнить .env.prod реальными ключами
docker-compose -f docker-compose.prod.yml up -d --build
```

## Чеклист перехода в live

- [ ] Safe стратегии: PF > 1.5, DD < 20%, Trades > 100
- [ ] Risky стратегии: PF > 1.8, DD < 35%, Trades > 50
- [ ] Shadow gate пройден (50+ сделок) для каждого бота
- [ ] Telegram алерты работают
- [ ] AI Signal Filter включён
- [ ] BINANCE_TESTNET=false только после всех проверок
