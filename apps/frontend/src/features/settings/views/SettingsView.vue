<template>
  <div style="max-width: 700px;">
    <n-h2>Настройки</n-h2>

    <n-card title="Глобальные лимиты" style="margin-bottom: 16px;">
      <n-form label-placement="left" label-width="200">
        <n-form-item label="Макс открытых позиций">
          <n-input-number v-model:value="settings.maxPositions" :min="1" :max="20" />
        </n-form-item>
        <n-form-item label="Дневной лимит убытка (%)">
          <n-input-number v-model:value="settings.dailyLossLimit" :min="-50" :max="0" />
        </n-form-item>
      </n-form>
    </n-card>

    <n-card title="Binance Futures" style="margin-bottom: 16px;">
      <n-form label-placement="left" label-width="200">
        <n-form-item label="Макс leverage">
          <n-input-number v-model:value="settings.maxLeverage" :min="1" :max="5" />
        </n-form-item>
        <n-form-item label="Тип маржи">
          <n-select v-model:value="settings.marginType" :options="[{ label: 'ISOLATED', value: 'ISOLATED' }, { label: 'CROSS (не рекомендуется)', value: 'CROSS', disabled: true }]" />
        </n-form-item>
      </n-form>
    </n-card>

    <n-card title="AI Filter" style="margin-bottom: 16px;">
      <n-form label-placement="left" label-width="200">
        <n-form-item label="AI Filter включён">
          <n-switch v-model:value="settings.aiFilterEnabled" />
        </n-form-item>
        <n-form-item label="Порог confidence">
          <n-slider v-model:value="settings.aiConfidenceThreshold" :min="0" :max="1" :step="0.05" />
        </n-form-item>
      </n-form>
    </n-card>

    <n-card title="API ключи" style="margin-bottom: 16px;">
      <n-form label-placement="left" label-width="200">
        <n-form-item label="Binance API Key">
          <n-input v-model:value="settings.binanceApiKey" type="password" show-password-on="click" placeholder="Введите ключ..." />
        </n-form-item>
        <n-form-item label="Tradernet Public Key">
          <n-input v-model:value="settings.tradernetPublicKey" type="password" show-password-on="click" placeholder="Введите ключ..." />
        </n-form-item>
        <n-form-item label="Telegram Chat ID">
          <n-input v-model:value="settings.telegramChatId" placeholder="-1001234567890" />
        </n-form-item>
      </n-form>
    </n-card>

    <n-card title="Режим торговли" style="margin-bottom: 16px;">
      <n-space>
        <span>Все боты в Paper mode:</span>
        <n-switch v-model:value="settings.allPaper" />
      </n-space>
    </n-card>

    <n-button type="primary" :loading="loading" @click="saveSettings">Сохранить</n-button>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import {
  NH2, NCard, NForm, NFormItem, NInputNumber, NSelect, NSwitch,
  NSlider, NInput, NSpace, NButton, useMessage,
} from 'naive-ui'
import { useApi } from '../../../shared/composables/useApi'

const message = useMessage()
const { loading, request } = useApi()

const settings = reactive({
  maxPositions: 10,
  dailyLossLimit: -5,
  maxLeverage: 3,
  marginType: 'ISOLATED',
  aiFilterEnabled: true,
  aiConfidenceThreshold: 0.6,
  binanceApiKey: '',
  tradernetPublicKey: '',
  telegramChatId: '',
  allPaper: true,
})

async function saveSettings() {
  const result = await request('/api/settings', { method: 'PUT', body: settings })
  if (result !== null) {
    message.success('Настройки сохранены')
  } else {
    message.error('Ошибка сохранения')
  }
}
</script>
