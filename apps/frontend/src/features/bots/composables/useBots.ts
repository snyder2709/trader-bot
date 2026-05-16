import { ref, onMounted } from 'vue'
import { useApi } from '../../../shared/composables/useApi'
import type { BotConfig } from '../../../shared/types'

/** Загрузить список активных ботов */
export function useBots() {
  const { loading, request } = useApi()
  const bots = ref<BotConfig[]>([])

  async function load() {
    const data = await request<BotConfig[]>('/api/bots')
    if (data) bots.value = data
  }

  async function killAll() {
    await request('/api/bots/kill-all', { method: 'POST' })
    await load()
  }

  async function togglePaper(id: number, isPaper: boolean) {
    await request(`/api/bots/${id}`, { method: 'PUT', body: { isPaper } })
    await load()
  }

  async function toggleActive(id: number, isActive: boolean) {
    await request(`/api/bots/${id}`, { method: 'PUT', body: { isActive } })
    await load()
  }

  onMounted(load)

  return { loading, bots, load, killAll, togglePaper, toggleActive }
}
