<template>
  <div v-if="bot">
    <n-space align="center" style="margin-bottom: 16px;">
      <n-h2 style="margin: 0;">{{ bot.name }}</n-h2>
      <ProviderBadge :provider="bot.provider" />
      <RiskBadge :strategy="bot.strategy" />
    </n-space>

    <n-grid :cols="2" :x-gap="16" :y-gap="16">
      <n-gi>
        <n-card title="Shadow Gate">
          <n-progress
            type="line"
            :percentage="shadowPct"
            :indicator-placement="'inside'"
          />
          <p>{{ bot.shadowCompletedTrades }} / {{ bot.shadowGateRequired }} сделок</p>
        </n-card>
      </n-gi>
      <n-gi>
        <n-card title="Параметры">
          <n-descriptions bordered :column="1">
            <n-descriptions-item label="Символ">{{ bot.symbol }}</n-descriptions-item>
            <n-descriptions-item label="Стратегия">{{ bot.strategy }}</n-descriptions-item>
            <n-descriptions-item label="Таймфрейм">{{ bot.timeframeFast }}</n-descriptions-item>
            <n-descriptions-item label="Капитал">{{ (bot.capitalPct * 100).toFixed(0) }}%</n-descriptions-item>
            <n-descriptions-item label="Leverage">x{{ bot.leverage }} {{ bot.marginType }}</n-descriptions-item>
          </n-descriptions>
        </n-card>
      </n-gi>
    </n-grid>

    <n-card title="История бэктестов" style="margin-top: 16px;">
      <LoadingSpinner v-if="loading" />
      <n-empty v-else-if="backtests.length === 0" description="Нет результатов" />
      <n-data-table v-else :columns="backtestColumns" :data="backtests" />
    </n-card>
  </div>
  <LoadingSpinner v-else />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { useRoute } from 'vue-router'
import {
  NH2, NSpace, NGrid, NGi, NCard, NProgress,
  NDescriptions, NDescriptionsItem, NDataTable, NEmpty,
} from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useApi } from '../../../shared/composables/useApi'
import ProviderBadge from '../../../shared/components/ProviderBadge.vue'
import RiskBadge from '../../../shared/components/RiskBadge.vue'
import LoadingSpinner from '../../../shared/components/LoadingSpinner.vue'
import type { BotConfig, BacktestResult } from '../../../shared/types'

const route = useRoute()
const { loading, request } = useApi()
const bot = ref<BotConfig | null>(null)
const backtests = ref<BacktestResult[]>([])

const shadowPct = computed(() =>
  bot.value ? Math.min(100, Math.round((bot.value.shadowCompletedTrades / bot.value.shadowGateRequired) * 100)) : 0,
)

const backtestColumns: DataTableColumns<BacktestResult> = [
  { title: 'Дата', key: 'createdAt', render: (r) => new Date(r.createdAt).toLocaleDateString('ru-RU') },
  { title: 'PF', key: 'profitFactor', render: (r) => Number(r.profitFactor).toFixed(2) },
  { title: 'DD', key: 'maxDrawdown', render: (r) => `${(Number(r.maxDrawdown) * 100).toFixed(1)}%` },
  { title: 'Trades', key: 'totalTrades' },
  { title: 'WR', key: 'winRate', render: (r) => `${(Number(r.winRate) * 100).toFixed(1)}%` },
  {
    title: 'Статус',
    key: 'passed',
    render: (r) => h('span', { style: { color: r.passed ? '#18a058' : '#d03050' } }, r.passed ? '✅ Пройден' : '❌ Провален'),
  },
]

onMounted(async () => {
  const id = route.params.id as string
  const [b, bt] = await Promise.all([
    request<BotConfig>(`/api/bots/${id}`),
    request<BacktestResult[]>(`/api/backtest/history?strategy=&limit=10`),
  ])
  if (b) bot.value = b
  if (bt) backtests.value = bt
})
</script>
