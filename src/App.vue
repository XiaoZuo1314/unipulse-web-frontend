<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TopNav from '@/components/TopNav/index.vue'
import SideNav from '@/components/SideNav/index.vue'

const route = useRoute()

// 判断是否为全屏页面（如登录页）
const isFullScreenPage = computed(() => {
  const fullScreenRoutes = ['/login', '/register'] // 可以添加更多需要全屏的路由
  return fullScreenRoutes.includes(route.path)
})
</script>

<template>
  <!-- 全屏页面布局 -->
  <div v-if="isFullScreenPage" class="h-screen w-screen">
    <router-view></router-view>
  </div>

  <!-- 正常页面布局 -->
  <div v-else class="h-screen flex justify-center">
    <!-- 居中容器 -->
    <div class="w-full 2xl:container flex flex-col">
      <!-- 顶部导航栏 -->
      <TopNav></TopNav>
      <!-- 主体内容区域 -->
      <div class="flex-1 flex min-h-0">
        <!-- 侧边导航栏 -->
        <div class="flex-shrink-0">
          <SideNav></SideNav>
        </div>
        <!-- 内容区域 -->
        <div class="flex-1 overflow-hidden">
          <div class="content pl-8">
            <router-view></router-view>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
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
