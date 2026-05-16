import { darkTheme, lightTheme, useOsTheme } from 'naive-ui'
import { computed } from 'vue'
import { useColorMode } from '@vueuse/core'

export function useAppTheme() {
  const colorMode = useColorMode()
  const osTheme = useOsTheme()

  const theme = computed(() => {
    const mode = colorMode.value === 'auto' ? osTheme.value : colorMode.value
    return mode === 'dark' ? darkTheme : lightTheme
  })

  return { theme, colorMode }
}
