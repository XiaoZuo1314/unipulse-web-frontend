import { createRouter, createWebHistory } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

// 配置 NProgress
NProgress.configure({
  easing: 'ease',
  speed: 500,
  showSpinner: false,
  trickleSpeed: 200,
  minimum: 0.3,
})

// 获取 accessToken 的辅助函数（从 pinia store 持久化数据中读取）
const getToken = (): string | null => {
  try {
    const userStoreData = localStorage.getItem('user-store')
    if (userStoreData) {
      return JSON.parse(userStoreData).accessToken || null
    }
  } catch (e) {
    console.error('解析 token 失败:', e)
  }
  return null
}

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
      meta: { requiresAuth: true },
    },
    {
      path: '/message',
      component: () => import('@/views/message/index.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/ai-chat',
      component: () => import('@/views/aiChat/index.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/user',
      component: () => import('@/views/user/index.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/publish',
      component: () => import('@/views/publish/index.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/search',
      component: () => import('@/views/search/index.vue'),
    },
    {
      path: '/demo',
      component: () => import('@/views/demo/index.vue'),
    },
    {
      path: '/',
      redirect: '/home',
    },
  ],
})

// 路由守卫：检查登录权限
router.beforeEach((to, from, next) => {
  NProgress.start()
  const token = getToken()

  // 如果路由需要认证但没有 token，弹出确认框
  if (to.meta.requiresAuth && !token) {
    ElMessageBox.confirm('请先登录后再访问', '提示', {
      confirmButtonText: '去登录',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        next('/login')
      })
      .catch(() => {
        next(false) // 取消跳转，停留在当前页
      })
  } else {
    next()
  }
})

// 路由后置钩子：结束进度条
router.afterEach(() => {
  NProgress.done()
})

export default router
