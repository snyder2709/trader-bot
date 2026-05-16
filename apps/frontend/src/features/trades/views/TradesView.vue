<template>
  <div>
    <n-h2>Сделки</n-h2>

    <n-space style="margin-bottom: 16px;">
      <n-input v-model:value="symbolFilter" placeholder="Символ..." clearable style="width: 150px;" />
      <n-button @click="loadFiltered">Фильтр</n-button>
      <n-button @click="exportCsv">Экспорт CSV</n-button>
    </n-space>

    <n-grid :cols="4" :x-gap="12" style="margin-bottom: 16px;">
      <n-gi><n-statistic label="Сделок" :value="trades.length" /></n-gi>
      <n-gi><n-statistic label="Win Rate" :value="winRate" suffix="%" /></n-gi>
      <n-gi><n-statistic label="Profit Factor" :value="profitFactor" /></n-gi>
    </n-grid>

    <LoadingSpinner v-if="loading" />
    <n-data-table v-else :columns="columns" :data="trades" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { NH2, NSpace, NInput, NButton, NGrid, NGi, NStatistic, NDataTable, useMessage } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useTrades } from '../composables/useTrades'
import LoadingSpinner from '../../../shared/components/LoadingSpinner.vue'
import type { Trade } from '../../../shared/types'

const message = useMessage()
const { loading, trades, load } = useTrades()
const symbolFilter = ref('')

const winRate = computed(() => {
  if (!trades.value.length) return 0
  const wins = trades.value.filter((t) => (t.pnl ?? 0) > 0).length
  return ((wins / trades.value.length) * 100).toFixed(1)
})

const profitFactor = computed(() => {
  const grossProfit = trades.value.filter((t) => (t.pnl ?? 0) > 0).reduce((s, t) => s + (t.pnl ?? 0), 0)
  const grossLoss = Math.abs(trades.value.filter((t) => (t.pnl ?? 0) < 0).reduce((s, t) => s + (t.pnl ?? 0), 0))
  return grossLoss === 0 ? '∞' : (grossProfit / grossLoss).toFixed(2)
})

async function loadFiltered() {
  await load(symbolFilter.value ? { symbol: symbolFilter.value } : undefined)
}

function exportCsv() {
  const header = 'ID,Символ,Направление,Вход,Выход,PnL,Дата'
  const rows = trades.value.map(
    (t) => `${t.id},${t.symbol},${t.direction},${t.entryPrice},${t.exitPrice ?? ''},${t.pnl ?? ''},${t.createdAt}`,
  )
  const csv = [header, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `trades-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
  message.success('CSV экспортирован')
}

const columns: DataTableColumns<Trade> = [
  { title: 'Символ', key: 'symbol' },
  { title: 'Направление', key: 'direction' },
  { title: 'Вход', key: 'entryPrice', render: (r) => `$${r.entryPrice}` },
  { title: 'PnL', key: 'pnl', render: (r) => r.pnl != null ? `$${r.pnl.toFixed(2)}` : '—' },
  { title: 'Paper', key: 'isPaper', render: (r) => r.isPaper ? '📋' : '🔴' },
  { title: 'Дата', key: 'createdAt', render: (r) => new Date(r.createdAt).toLocaleDateString('ru-RU') },
]
</script>
