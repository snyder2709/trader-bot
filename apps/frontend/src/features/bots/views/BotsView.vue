<template>
  <div>
    <n-space justify="space-between" align="center" style="margin-bottom: 16px;">
      <n-h2 style="margin: 0;">Боты</n-h2>
      <n-button type="primary" @click="$router.push('/bots/new')">+ Добавить бота</n-button>
    </n-space>

    <LoadingSpinner v-if="loading" />

    <n-data-table
      v-else
      :columns="columns"
      :data="bots"
      :row-key="(row) => row.id"
    />
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import { useRouter } from 'vue-router'
import { NH2, NSpace, NButton, NDataTable, NSwitch, NProgress, NButtonGroup } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useBots } from '../composables/useBots'
import StatusBadge from '../../../shared/components/StatusBadge.vue'
import ProviderBadge from '../../../shared/components/ProviderBadge.vue'
import RiskBadge from '../../../shared/components/RiskBadge.vue'
import PnlDisplay from '../../../shared/components/PnlDisplay.vue'
import LoadingSpinner from '../../../shared/components/LoadingSpinner.vue'
import type { BotConfig } from '../../../shared/types'

const router = useRouter()
const { loading, bots, togglePaper, toggleActive } = useBots()

const columns: DataTableColumns<BotConfig> = [
  {
    title: 'Провайдер',
    key: 'provider',
    render: (row) => h(ProviderBadge, { provider: row.provider }),
  },
  {
    title: 'Стратегия',
    key: 'strategy',
    render: (row) => h(RiskBadge, { strategy: row.strategy }),
  },
  { title: 'Символ', key: 'symbol' },
  {
    title: 'Статус',
    key: 'status',
    render: (row) => {
      const status = !row.isActive
        ? 'stopped'
        : row.isPaper && row.shadowCompletedTrades < row.shadowGateRequired
        ? 'shadow'
        : row.isPaper
        ? 'paper'
        : 'active'
      return h(StatusBadge, { status })
    },
  },
  {
    title: 'Shadow',
    key: 'shadow',
    render: (row) =>
      h(NProgress, {
        type: 'line',
        percentage: Math.min(100, Math.round((row.shadowCompletedTrades / row.shadowGateRequired) * 100)),
        indicatorPlacement: 'inside',
        style: { width: '120px' },
      }),
  },
  {
    title: 'Paper/Live',
    key: 'isPaper',
    render: (row) =>
      h(NSwitch, {
        value: row.isPaper,
        'onUpdate:value': (val: boolean) => togglePaper(row.id, val),
      }),
  },
  {
    title: 'Активен',
    key: 'isActive',
    render: (row) =>
      h(NSwitch, {
        value: row.isActive,
        'onUpdate:value': (val: boolean) => toggleActive(row.id, val),
      }),
  },
  {
    title: 'Действия',
    key: 'actions',
    render: (row) =>
      h(NButtonGroup, {}, {
        default: () => [
          h(NButton, { size: 'small', onClick: () => router.push(`/bots/${row.id}`) }, { default: () => 'Детали' }),
        ],
      }),
  },
]
</script>
