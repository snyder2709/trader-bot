import { ref, onMounted } from 'vue'
import { useApi } from '../../../shared/composables/useApi'
import type { Trade } from '../../../shared/types'

/** Загрузить историю сделок */
export function useTrades() {
  const { loading, request } = useApi()
  const trades = ref<Trade[]>([])

  async function load(filters?: { symbol?: string; from?: string; to?: string }) {
    const params = new URLSearchParams(filters as Record<string, string>).toString()
    const data = await request<Trade[]>(`/api/trades${params ? '?' + params : ''}`)
    if (data) trades.value = data
  }

  onMounted(() => load())

  return { loading, trades, load }
}
