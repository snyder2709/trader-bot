import { computed, ref } from 'vue'
import { useWebSocket } from '@vueuse/core'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3000'

export interface PortfolioUpdate {
  timestamp: number
  message: string
}

/** Подключиться к WebSocket серверу и подписаться на обновления */
export function useTradingSocket() {
  const lastUpdate = ref<PortfolioUpdate | null>(null)

  const { data, status, send } = useWebSocket(`${WS_URL}/socket.io`, {
    autoReconnect: {
      retries: 10,
      delay: 3000,
    },
    heartbeat: {
      message: 'ping',
      interval: 30000,
      pongTimeout: 5000,
    },
  })

  const isConnected = computed(() => status.value === 'OPEN')

  // Парсим входящие сообщения
  const rawData = computed(() => {
    if (!data.value) return null
    try {
      return JSON.parse(data.value as string) as PortfolioUpdate
    } catch {
      return null
    }
  })

  return { data: rawData, status, isConnected, send, lastUpdate }
}
