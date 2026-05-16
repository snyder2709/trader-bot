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
      <n-radio-group v-model:value="form.provider">
        <n-space vertical>
          <n-radio value="tradernet">Freedom Broker (Tradernet) — Safe стратегии</n-radio>
          <n-radio value="binance">Binance Futures — Risky стратегии ⚠️</n-radio>
        </n-space>
      </n-radio-group>
      <n-button type="primary" style="margin-top: 16px;" @click="step = 2">Далее</n-button>
    </n-card>

    <!-- Шаг 2: Стратегия -->
    <n-card v-if="step === 2">
      <n-alert v-if="form.provider === 'binance'" type="warning" style="margin-bottom: 16px;">
        ⚠️ Фьючерсы — высокий риск! Возможна ликвидация всей позиции.
      </n-alert>
      <n-radio-group v-model:value="form.strategy">
        <n-space vertical>
          <template v-if="form.provider === 'tradernet'">
            <n-radio value="MTF_RSI">MTF RSI-дивергенция (15m + 4H)</n-radio>
            <n-radio value="DONCHIAN">Donchian Channel (15m)</n-radio>
          </template>
          <template v-else>
            <n-radio value="FUTURES_BREAKOUT">Futures Breakout (15m) ⚡</n-radio>
          </template>
        </n-space>
      </n-radio-group>
      <n-space style="margin-top: 16px;">
        <n-button @click="step = 1">Назад</n-button>
        <n-button type="primary" @click="step = 3">Далее</n-button>
      </n-space>
    </n-card>

    <!-- Шаг 3: Параметры -->
    <n-card v-if="step === 3">
      <n-form :model="form" label-placement="left" label-width="140">
        <n-form-item label="Название">
          <n-input v-model:value="form.name" placeholder="Мой бот AAPL" />
        </n-form-item>
        <n-form-item label="Символ">
          <n-input v-model:value="form.symbol" placeholder="AAPL.US" />
        </n-form-item>
        <n-form-item label="Капитал (%)">
          <n-input-number v-model:value="form.capitalPct" :min="0.01" :max="0.5" :step="0.01" />
        </n-form-item>
        <n-form-item label="Режим">
          <n-switch v-model:value="form.isPaper">
            <template #checked>Paper</template>
            <template #unchecked>Live ⚠️</template>
          </n-switch>
        </n-form-item>
      </n-form>
      <n-space style="margin-top: 16px;">
        <n-button @click="step = 2">Назад</n-button>
        <n-button type="primary" :loading="loading" @click="handleCreate">Создать бота</n-button>
      </n-space>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import {
  NH2, NCard, NSteps, NStep, NRadioGroup, NRadio, NSpace, NButton,
  NAlert, NForm, NFormItem, NInput, NInputNumber, NSwitch, useMessage,
} from 'naive-ui'
import { useApi } from '../../../shared/composables/useApi'

const router = useRouter()
const message = useMessage()
const { loading, request } = useApi()
const step = ref(1)

const form = reactive({
  name: '',
  symbol: '',
  provider: 'tradernet' as 'tradernet' | 'binance',
  strategy: 'MTF_RSI' as string,
  capitalPct: 0.1,
  isPaper: true,
})

async function handleCreate() {
  const result = await request('/api/bots', { method: 'POST', body: form })
  if (result) {
    message.success('Бот создан!')
    router.push('/bots')
  } else {
    message.error('Ошибка создания бота')
  }
}
</script>
