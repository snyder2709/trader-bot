<template>
  <div style="max-width: 600px;">
    <n-h2>Новый бот</n-h2>

    <n-steps :current="step" style="margin-bottom: 24px;">
      <n-step title="Провайдер" />
      <n-step title="Стратегия" />
      <n-step title="Параметры" />
    </n-steps>

    <!-- Шаг 1: Провайдер -->
    <n-card v-if="step === 1">
      <n-spin :show="loadingProviders">
        <n-radio-group v-model:value="form.provider">
          <n-space vertical>
            <n-radio
              v-for="p in providers"
              :key="p.code"
              :value="p.code"
            >
              <strong>{{ p.title }}</strong>
              <div style="font-size: 12px; color: #888;">{{ p.description }}</div>
            </n-radio>
          </n-space>
        </n-radio-group>
      </n-spin>
      <n-button
        type="primary"
        style="margin-top: 16px;"
        :disabled="!form.provider"
        @click="goToStep2"
      >
        Далее
      </n-button>
    </n-card>

    <!-- Шаг 2: Стратегия -->
    <n-card v-if="step === 2">
      <n-alert
        v-if="selectedProviderHasRisky"
        type="warning"
        style="margin-bottom: 16px;"
      >
        ⚠️ Фьючерсы — высокий риск! Возможна ликвидация всей позиции.
      </n-alert>
      <n-spin :show="loadingStrategies">
        <n-radio-group v-model:value="form.strategy">
          <n-space vertical>
            <n-radio
              v-for="s in strategies"
              :key="s.code"
              :value="s.code"
            >
              <strong>{{ s.title }}</strong>
              <n-tag
                :type="s.riskLevel === 'risky' ? 'error' : 'success'"
                size="small"
                style="margin-left: 8px;"
              >
                {{ s.riskLevel }}
              </n-tag>
              <div style="font-size: 12px; color: #888;">{{ s.description }}</div>
            </n-radio>
          </n-space>
        </n-radio-group>
      </n-spin>
      <n-space style="margin-top: 16px;">
        <n-button @click="step = 1">Назад</n-button>
        <n-button type="primary" :disabled="!form.strategy" @click="goToStep3">Далее</n-button>
      </n-space>
    </n-card>

    <!-- Шаг 3: Параметры -->
    <n-card v-if="step === 3">
      <n-spin :show="loadingParams">
        <n-form :model="form" label-placement="left" label-width="160">
          <n-form-item label="Название">
            <n-input v-model:value="form.name" placeholder="Мой бот" />
          </n-form-item>

          <n-form-item label="Символ">
            <n-select
              v-model:value="form.symbol"
              :options="symbolOptions"
              placeholder="Выберите инструмент"
              filterable
            />
          </n-form-item>

          <n-form-item label="Капитал (доля)">
            <n-input-number
              v-model:value="form.capitalPct"
              :min="0.01"
              :max="0.5"
              :step="0.01"
              :precision="2"
            />
          </n-form-item>

          <n-form-item label="Плечо">
            <n-input-number
              v-model:value="form.leverage"
              :min="1"
              :max="5"
              :step="1"
            />
          </n-form-item>

          <n-form-item label="Режим">
            <n-switch v-model:value="form.isPaper">
              <template #checked>Paper</template>
              <template #unchecked>Live ⚠️</template>
            </n-switch>
          </n-form-item>
        </n-form>
      </n-spin>
      <n-space style="margin-top: 16px;">
        <n-button @click="step = 2">Назад</n-button>
        <n-button type="primary" :loading="creating" @click="handleCreate">Создать бота</n-button>
      </n-space>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  NH2, NCard, NSteps, NStep, NRadioGroup, NRadio, NSpace, NButton,
  NAlert, NForm, NFormItem, NInput, NInputNumber, NSwitch, NSpin,
  NSelect, NTag, useMessage,
} from 'naive-ui'
import { useApi } from '../../../shared/composables/useApi'
import {
  getProviders,
  getStrategiesByProvider,
  getSymbolsByProvider,
  getStrategyParams,
} from '../../../shared/services/registryService'
import type { ExchangeProvider, TradingStrategy, TradingSymbol } from '../../../shared/types'

const router = useRouter()
const message = useMessage()
const { loading: creating, request } = useApi()

const step = ref(1)
const providers = ref<ExchangeProvider[]>([])
const strategies = ref<TradingStrategy[]>([])
const symbols = ref<TradingSymbol[]>([])
const loadingProviders = ref(false)
const loadingStrategies = ref(false)
const loadingParams = ref(false)

const form = reactive({
  name: '',
  symbol: '',
  provider: '',
  strategy: '',
  capitalPct: 0.1,
  leverage: 1,
  isPaper: true,
  // Дополнительные params из defaultParams стратегии
  params: {} as Record<string, unknown>,
})

const selectedProviderHasRisky = computed(() =>
  strategies.value.some((s) => s.riskLevel === 'risky'),
)

const symbolOptions = computed(() =>
  symbols.value.map((s) => ({ label: `${s.code} — ${s.title}`, value: s.code })),
)

// Загрузить провайдеры при монтировании
loadingProviders.value = true
getProviders()
  .then((data) => { providers.value = data })
  .catch(() => message.error('Ошибка загрузки провайдеров'))
  .finally(() => { loadingProviders.value = false })

async function goToStep2() {
  step.value = 2
  loadingStrategies.value = true
  form.strategy = ''
  try {
    strategies.value = await getStrategiesByProvider(form.provider)
  } catch {
    message.error('Ошибка загрузки стратегий')
  } finally {
    loadingStrategies.value = false
  }
}

async function goToStep3() {
  step.value = 3
  loadingParams.value = true
  form.symbol = ''
  try {
    const [params, syms] = await Promise.all([
      getStrategyParams(form.strategy),
      getSymbolsByProvider(form.provider),
    ])
    form.params = params
    if (typeof params.capitalPct === 'number') form.capitalPct = params.capitalPct
    if (typeof params.leverage === 'number') form.leverage = params.leverage
    symbols.value = syms
  } catch {
    message.error('Ошибка загрузки параметров')
  } finally {
    loadingParams.value = false
  }
}

async function handleCreate() {
  if (!form.name || !form.symbol) {
    message.warning('Заполните название и символ')
    return
  }
  const payload = {
    name: form.name,
    symbol: form.symbol,
    provider: form.provider,
    strategy: form.strategy,
    capitalPct: form.capitalPct,
    leverage: form.leverage,
    isPaper: form.isPaper,
    ...form.params,
  }
  const result = await request('/api/bots', { method: 'POST', body: payload })
  if (result !== null) {
    message.success('Бот создан!')
    router.push('/bots')
  } else {
    message.error('Ошибка создания бота')
  }
}
</script>
