<template>
  <n-config-provider :theme="theme">
    <n-message-provider>
      <n-notification-provider>
        <AppLayout>
          <router-view />
        </AppLayout>
      </n-notification-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { NConfigProvider, NMessageProvider, NNotificationProvider } from 'naive-ui'
import { useAppTheme } from './naive-theme'
import AppLayout from '../shared/components/AppLayout.vue'

const { theme } = useAppTheme()
</script>
