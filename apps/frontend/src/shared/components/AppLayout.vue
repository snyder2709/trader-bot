<template>
  <n-layout has-sider style="height: 100vh;">
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="220"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
    >
      <div style="padding: 16px; font-weight: bold; font-size: 16px;">
        {{ collapsed ? '🤖' : '🤖 TradingBot' }}
      </div>
      <n-menu
        :collapsed="collapsed"
        :collapsed-width="64"
        :options="menuOptions"
        :value="activeRoute"
        @update:value="handleMenuSelect"
      />
    </n-layout-sider>

    <n-layout>
      <n-layout-header bordered style="padding: 0 16px; display: flex; align-items: center; justify-content: space-between; height: 56px;">
        <span style="font-size: 14px; color: #666;">
          WS:
          <span :style="{ color: isConnected ? '#18a058' : '#d03050' }">●</span>
          {{ isConnected ? 'Подключён' : 'Отключён' }}
        </span>

        <n-button type="error" size="small" @click="handleKillAll">
          🛑 KILL ALL
        </n-button>
      </n-layout-header>

      <n-layout-content style="padding: 24px; overflow-y: auto;">
        <slot />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  NLayout, NLayoutSider, NLayoutHeader, NLayoutContent,
  NMenu, NButton, useMessage,
} from 'naive-ui'
import type { MenuOption } from 'naive-ui'
import { useTradingSocket } from '../composables/useTrading'
import { apiRequest } from '../composables/useApi'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const collapsed = ref(false)
const { isConnected } = useTradingSocket()

const activeRoute = computed(() => route.path)

const menuOptions: MenuOption[] = [
  { label: 'Dashboard', key: '/dashboard' },
  { label: 'Боты', key: '/bots' },
  { label: 'Сделки', key: '/trades' },
  { label: 'Бэктест', key: '/backtest' },
  { label: 'Настройки', key: '/settings' },
]

function handleMenuSelect(key: string) {
  router.push(key)
}

async function handleKillAll() {
  try {
    await apiRequest('/api/bots/kill-all', { method: 'POST' })
    message.success('Все боты остановлены')
  } catch {
    message.error('Ошибка остановки ботов')
  }
}
</script>
