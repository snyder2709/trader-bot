<template>
  <n-tag :type="strategy === 'FUTURES_BREAKOUT' ? 'error' : 'success'" size="small">
    {{ strategy === 'FUTURES_BREAKOUT' ? 'Risky' : 'Safe' }}
  </n-tag>
</template>

<script setup lang="ts">
import { NTag } from 'naive-ui'

defineProps<{
  strategy: string
}>()
</script>
