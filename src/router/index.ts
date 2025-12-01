import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/home',
      component: () => import('@/views/layout/index.vue'),
    },
    {
      path: '/login',
      component: () => import('@/views/login/index.vue'),
    },
    {
      path: '/note',
      component: () => import('@/views/noteDetail/index.vue'),
    },
    {
      path: '/notification',
      component: () => import('@/views/notification/index.vue'),
    },
    {
      path: '/message',
      component: () => import('@/views/message/index.vue'),
    },
    {
      path: '/user',
      component: () => import('@/views/user/index.vue'),
    },
    {
      path: '/',
      redirect: '/home',
    },
  ],
})

export default router
