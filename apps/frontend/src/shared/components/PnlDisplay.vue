<template>
  <span :style="{ color: pnlColor, fontWeight: 600 }">
    {{ formattedPnl }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  value: number
  currency?: string
  isPercent?: boolean
}>()

const pnlColor = computed(() => {
  if (props.value > 0) return '#18a058'
  if (props.value < 0) return '#d03050'
  return '#909399'
})

const formattedPnl = computed(() => {
  const sign = props.value > 0 ? '+' : ''
  if (props.isPercent) return `${sign}${props.value.toFixed(2)}%`
  const currency = props.currency || '$'
  return `${sign}${currency}${Math.abs(props.value).toFixed(2)}`
})
</script>
