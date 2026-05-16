<template>
  <div class="spinner-wrap">
    <n-spin :size="size" />
  </div>
</template>

<script setup lang="ts">
import { NSpin } from 'naive-ui'

withDefaults(defineProps<{ size?: 'small' | 'medium' | 'large' }>(), {
  size: 'medium',
})
</script>

<style scoped>
.spinner-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
}
</style>
