import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    {
      path: '/dashboard',
      component: () => import('../features/dashboard/views/DashboardView.vue'),
    },
    {
      path: '/bots',
      component: () => import('../features/bots/views/BotsView.vue'),
    },
    {
      path: '/bots/new',
      component: () => import('../features/bots/views/BotNewView.vue'),
    },
    {
      path: '/bots/:id',
      component: () => import('../features/bots/views/BotDetailView.vue'),
    },
    {
      path: '/trades',
      component: () => import('../features/trades/views/TradesView.vue'),
    },
    {
      path: '/backtest',
      component: () => import('../features/backtest/views/BacktestView.vue'),
    },
    {
      path: '/settings',
      component: () => import('../features/settings/views/SettingsView.vue'),
    },
  ],
})

export { router }
