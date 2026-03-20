<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TopNav from '@/components/TopNav/index.vue'
import SideNav from '@/components/SideNav/index.vue'

const route = useRoute()

// 判断是否为全屏页面（如登录页）
const isFullScreenPage = computed(() => {
  // 确保路由已经准备好，避免刷新时的闪烁
  if (!route.path || route.path === '/') {
    return false
  }
  const fullScreenRoutes = ['/login', '/register', '/note'] // 可以添加更多需要全屏的路由
  return fullScreenRoutes.includes(route.path)
})

// 检查路由是否已准备好
const isRouterReady = computed(() => {
  return route.path && route.path !== '/'
})
</script>

<template>
  <!-- 路由加载中的占位 -->
  <div v-if="!isRouterReady" class="flex items-center justify-center w-screen h-screen"></div>

  <!-- 全屏页面布局 -->
  <div v-else-if="isFullScreenPage" class="w-screen h-screen">
    <router-view></router-view>
  </div>

  <!-- 正常页面布局 -->
  <!-- 背景图片 -->
  <!-- bg-[url('../assets/images/bg.avif')] -->
  <div v-else class="flex h-screen px-10">
    <!-- 居中容器 -->
    <div class="flex flex-col w-full">
      <!-- 顶部导航栏 -->
      <TopNav></TopNav>
      <!-- 主体内容区域 -->
      <div class="flex flex-1 min-h-0">
        <!-- 侧边导航栏 -->
        <div class="flex-shrink-0">
          <SideNav></SideNav>
        </div>
        <!-- 内容区域 -->
        <div class="flex-1 overflow-hidden">
          <div class="px-5 content">
            <router-view></router-view>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 响应式布局优化 */
.content {
  min-width: 0;
  /* 防止flex子元素溢出 */
}

/* 小屏幕优化 */
@media (max-width: 768px) {
  .content {
    padding-left: 0.75rem !important;
    padding-right: 0.75rem !important;
  }
}

/* 超小屏幕优化 */
@media (max-width: 480px) {
  .content {
    padding-left: 0.5rem !important;
    padding-right: 0.5rem !important;
  }
}
</style>
