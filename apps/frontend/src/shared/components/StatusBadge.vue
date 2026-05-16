<template>
  <n-tag :type="tagType" size="small" round>{{ label }}</n-tag>
</template>

<script setup lang="ts">
import { NTag } from 'naive-ui'
import { computed } from 'vue'

const props = defineProps<{
  status: 'active' | 'paper' | 'stopped' | 'shadow'
}>()

const tagType = computed(() => {
  switch (props.status) {
    case 'active': return 'success'
    case 'paper': return 'info'
    case 'shadow': return 'warning'
    case 'stopped': return 'error'
    default: return 'default'
  }
})

const label = computed(() => {
  switch (props.status) {
    case 'active': return 'Активен'
    case 'paper': return 'Paper'
    case 'shadow': return 'Shadow'
    case 'stopped': return 'Остановлен'
    default: return props.status
  }
})
</script>
