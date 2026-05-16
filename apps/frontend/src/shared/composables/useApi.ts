import { ref } from 'vue'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: unknown
}

/** Выполнить HTTP запрос к backend API */
export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body } = options

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(error || `HTTP ${response.status}`)
  }

  return response.json() as Promise<T>
}

/** Composable для HTTP запросов с обработкой ошибок через n-message */
export function useApi() {
  const loading = ref(false)

  async function request<T>(path: string, options: ApiOptions = {}): Promise<T | null> {
    loading.value = true
    try {
      return await apiRequest<T>(path, options)
    } catch (err) {
      // Notify через useMessage внутри компонента
      console.error('API error:', err)
      return null
    } finally {
      loading.value = false
    }
  }

  return { loading, request }
}
