<template>
  <div>
    <n-h2>Dashboard</n-h2>

    <n-grid :cols="3" :x-gap="16" :y-gap="16" style="margin-bottom: 24px;">
      <n-gi>
        <n-card title="Баланс">
          <n-statistic label="Всего" :value="stats?.totalBalance ?? 0" prefix="$" />
        </n-card>
      </n-gi>
      <n-gi>
        <n-card title="PnL сегодня">
          <PnlDisplay :value="stats?.dailyPnl ?? 0" is-percent />
        </n-card>
      </n-gi>
      <n-gi>
        <n-card title="Открытых позиций">
          <n-statistic :value="positions.length" />
        </n-card>
      </n-gi>
    </n-grid>

    <n-grid :cols="2" :x-gap="16" :y-gap="16">
      <n-gi>
        <n-card title="Активные позиции">
          <LoadingSpinner v-if="loading" />
          <n-empty v-else-if="positions.length === 0" description="Нет открытых позиций" />
          <n-list v-else>
            <n-list-item v-for="pos in positions" :key="pos.symbol">
              <n-thing :title="pos.symbol">
                <template #description>
                  {{ pos.direction }} · {{ pos.size }} · entry ${{ pos.entryPrice }}
                </template>
                <template #header-extra>
                  <PnlDisplay :value="pos.unrealizedPnl" />
                </template>
              </n-thing>
            </n-list-item>
          </n-list>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card title="Статус WebSocket">
          <n-space>
            <span>Соединение:</span>
            <span :style="{ color: isConnected ? '#18a058' : '#d03050' }">
              {{ isConnected ? '● Подключён' : '● Отключён' }}
            </span>
          </n-space>
        </n-card>
      </n-gi>
    </n-grid>
  </div>
</template>

<script setup lang="ts">
import {
  NH2, NCard, NGrid, NGi, NStatistic, NEmpty,
  NList, NListItem, NThing, NSpace,
} from 'naive-ui'
import { useDashboard } from '../composables/useDashboard'
import { useTradingSocket } from '../../../shared/composables/useTrading'
import PnlDisplay from '../../../shared/components/PnlDisplay.vue'
import LoadingSpinner from '../../../shared/components/LoadingSpinner.vue'

const { loading, stats, positions } = useDashboard()
const { isConnected } = useTradingSocket()
</script>
