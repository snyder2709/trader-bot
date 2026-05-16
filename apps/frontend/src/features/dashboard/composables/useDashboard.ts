import { ref, onMounted } from 'vue'
import { useApi } from '../../../shared/composables/useApi'
import type { PortfolioStats, Position } from '../../../shared/types'

/** Загрузить данные дашборда */
export function useDashboard() {
  const { loading, request } = useApi()
  const stats = ref<PortfolioStats | null>(null)
  const positions = ref<Position[]>([])

  async function load() {
    const [s, p] = await Promise.all([
      request<PortfolioStats>('/api/portfolio/stats'),
      request<Position[]>('/api/portfolio/positions'),
    ])
    if (s) stats.value = s
    if (p) positions.value = p
  }

  onMounted(load)

  return { loading, stats, positions, load }
}
