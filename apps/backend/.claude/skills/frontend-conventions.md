# Frontend соглашения (Vue 3 + Naive UI)

## Структура (LIFT)
Locate: feature/ папки по доменам (bots, trades, dashboard...)
Identify: имя файла = его назначение (BotList.vue, useBotStore.ts)
Flat: максимум 2 уровня вложенности внутри feature/
Try DRY: shared/ для переиспользуемого кода

## Feature структура
features/bots/
  components/   — BotCard.vue, BotTable.vue, BotForm.vue
  composables/  — useBots.ts, useBotForm.ts
  views/        — BotsView.vue, BotDetailView.vue
  types.ts      — локальные типы фичи

## SOLID в компонентах
S: один компонент = одна ответственность
O: props + emits для расширения без изменения
L: composables взаимозаменяемы через интерфейсы
I: не тащить лишние props
D: зависеть от composables, не от конкретных реализаций

## VueUse правило
СНАЧАЛА ищем в @vueuse/core:
useWebSocket, useFetch, useStorage, useLocalStorage,
useIntervalFn, useTitle, useColorMode, useBreakpoints...
Только если нет — пишем свой composable

## Naive UI
Использовать n-* компоненты (n-card, n-table, n-button, n-switch...)
Тёмная тема: darkTheme из naive-ui
Не писать кастомный CSS если есть Naive UI решение
