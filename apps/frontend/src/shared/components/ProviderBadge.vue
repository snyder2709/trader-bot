<template>
  <n-tag :type="provider === 'binance' ? 'warning' : 'info'" size="small">
    {{ label }}
  </n-tag>
</template>

<script setup lang="ts">
import { NTag } from 'naive-ui'
import { computed } from 'vue'

const props = defineProps<{
  provider: 'tradernet' | 'binance'
}>()

const label = computed(() =>
  props.provider === 'binance' ? 'Binance' : 'Freedom'
)
</script>
