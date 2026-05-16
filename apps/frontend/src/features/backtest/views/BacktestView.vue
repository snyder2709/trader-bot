<template>
  <div>
    <n-space justify="space-between" align="center" style="margin-bottom: 16px;">
      <n-h2 style="margin: 0;">Бэктест</n-h2>
      <n-button type="primary" :loading="loading" @click="runNow">Запустить сейчас</n-button>
    </n-space>

    <n-tabs>
      <n-tab-pane name="safe" tab="Safe стратегии">
        <LoadingSpinner v-if="loading" />
        <n-data-table v-else :columns="columns" :data="safeResults" />
      </n-tab-pane>
      <n-tab-pane name="risky" tab="Risky стратегии">
        <LoadingSpinner v-if="loading" />
        <n-data-table v-else :columns="columns" :data="riskyResults" />
      </n-tab-pane>
    </n-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { NH2, NSpace, NButton, NTabs, NTabPane, NDataTable, useMessage } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useApi } from '../../../shared/composables/useApi'
import LoadingSpinner from '../../../shared/components/LoadingSpinner.vue'
import type { BacktestResult } from '../../../shared/types'

const message = useMessage()
const { loading, request } = useApi()
const results = ref<BacktestResult[]>([])

const safeResults = computed(() => results.value.filter((r) => r.strategy !== 'FUTURES_BREAKOUT'))
const riskyResults = computed(() => results.value.filter((r) => r.strategy === 'FUTURES_BREAKOUT'))

async function load() {
  const data = await request<BacktestResult[]>('/api/backtest/history?limit=20')
  if (data) results.value = data
}

async function runNow() {
  message.info('Запуск бэктеста...')
  await load()
}

onMounted(load)

const columns: DataTableColumns<BacktestResult> = [
  { title: 'Стратегия', key: 'strategy' },
  { title: 'Провайдер', key: 'provider' },
  { title: 'PF', key: 'profitFactor', render: (r) => Number(r.profitFactor).toFixed(2) },
  { title: 'Max DD', key: 'maxDrawdown', render: (r) => `${(Number(r.maxDrawdown) * 100).toFixed(1)}%` },
  { title: 'Trades', key: 'totalTrades' },
  { title: 'Win Rate', key: 'winRate', render: (r) => `${(Number(r.winRate) * 100).toFixed(1)}%` },
  {
    title: 'Статус',
    key: 'passed',
    render: (r) => h('span', { style: { color: r.passed ? '#18a058' : '#d03050' } }, r.passed ? '✅' : '❌'),
  },
  { title: 'Дата', key: 'createdAt', render: (r) => new Date(r.createdAt).toLocaleDateString('ru-RU') },
]
</script>
