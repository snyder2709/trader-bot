<template>
  <div style="max-width: 700px;">
    <n-h2>Настройки</n-h2>

    <n-spin :show="loadingSettings">
      <n-card title="Глобальные лимиты" style="margin-bottom: 16px;">
        <n-form label-placement="left" label-width="220">
          <n-form-item label="Макс открытых позиций">
            <n-input-number v-model:value="settings['risk.maxPositions']" :min="1" :max="20" />
          </n-form-item>
          <n-form-item label="Дневной лимит убытка">
            <n-input-number
              v-model:value="settings['risk.dailyLossLimit']"
              :min="-0.5"
              :max="0"
              :step="0.01"
              :precision="2"
            />
            <span style="margin-left: 8px; color: #888;">доля от баланса</span>
          </n-form-item>
        </n-form>
      </n-card>

      <n-card title="Binance Futures" style="margin-bottom: 16px;">
        <n-form label-placement="left" label-width="220">
          <n-form-item label="Макс leverage">
            <n-input-number v-model:value="settings['risk.maxLeverage']" :min="1" :max="5" />
          </n-form-item>
          <n-form-item label="Тип маржи">
            <n-select
              v-model:value="settings['risk.defaultMarginType']"
              :options="[
                { label: 'ISOLATED', value: 'ISOLATED' },
                { label: 'CROSS (не рекомендуется)', value: 'CROSS', disabled: true },
              ]"
            />
          </n-form-item>
        </n-form>
      </n-card>

      <n-card title="AI Signal Filter" style="margin-bottom: 16px;">
        <n-form label-placement="left" label-width="220">
          <n-form-item label="AI Filter включён">
            <n-switch v-model:value="settings['ai.filterEnabled']" />
          </n-form-item>
          <n-form-item label="Порог confidence">
            <n-slider
              v-model:value="settings['ai.confidenceThreshold']"
              :min="0"
              :max="1"
              :step="0.05"
            />
          </n-form-item>
          <n-form-item label="Модель Claude">
            <n-input v-model:value="settings['ai.model']" />
          </n-form-item>
        </n-form>
      </n-card>

      <n-card title="Режим торговли" style="margin-bottom: 16px;">
        <n-space align="center">
          <span>Все боты в Paper mode:</span>
          <n-switch v-model:value="settings['trading.paperMode']" />
        </n-space>
      </n-card>

      <n-button type="primary" :loading="saving" @click="saveSettings">Сохранить</n-button>
    </n-spin>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import {
  NH2, NCard, NForm, NFormItem, NInputNumber, NSelect, NSwitch,
  NSlider, NInput, NSpace, NButton, NSpin, useMessage,
} from 'naive-ui'
import { apiRequest, useApi } from '../../../shared/composables/useApi'

const message = useMessage()
const { loading: saving, request } = useApi()
const loadingSettings = ref(false)

const settings = reactive<Record<string, unknown>>({
  'ai.filterEnabled': true,
  'ai.model': 'claude-haiku-4-5-20251001',
  'ai.confidenceThreshold': 0.6,
  'risk.maxPositions': 10,
  'risk.dailyLossLimit': -0.05,
  'risk.maxLeverage': 3,
  'risk.defaultMarginType': 'ISOLATED',
  'trading.paperMode': true,
})

onMounted(async () => {
  loadingSettings.value = true
  try {
    const data = await apiRequest<Record<string, unknown>>('/api/settings')
    Object.assign(settings, data)
  } catch {
    message.error('Ошибка загрузки настроек')
  } finally {
    loadingSettings.value = false
  }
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
