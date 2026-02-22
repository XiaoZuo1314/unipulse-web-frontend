<script setup lang="ts">
import { useRouter } from 'vue-router'
import { computed } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { User, Setting, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

// 用户信息
const userInfo = computed(() => userStore.userInfo)

const handleLogout = () => {
  userStore.clearUserInfo()
  router.push('/login')
}

const menuItems = [
  { label: '个人中心', path: '/user', icon: User },
  { label: '账号设置', path: '/settings', icon: Setting },
]
</script>

<template>
  <div class="w-[280px] bg-white rounded-lg shadow-xl py-4">
    <!-- 用户名 -->
    <p class="mb-3 font-medium text-center">{{ userInfo?.username || '琳深见鹿' }}</p>

    <!-- 数据行 -->
    <div class="flex items-center px-4 mb-4 text-sm text-center text-gray-600">
      <div class="flex-1 cursor-pointer hover:text-gray-900">
        <div class="font-medium">{{ userInfo?.trendCount || 0 }}</div>
        <div class="text-xs">关注</div>
      </div>
      <div class="flex-1 cursor-pointer hover:text-gray-900">
        <div class="font-medium">{{ userInfo?.fanCount || 0 }}</div>
        <div class="text-xs">粉丝</div>
      </div>
      <div class="flex-1 cursor-pointer hover:text-gray-900">
        <div class="font-medium">{{ userInfo?.followerCount || 0 }}</div>
        <div class="text-xs">获赞</div>
      </div>
    </div>

    <!-- 菜单列表 -->
    <div class="px-6">
      <div
        v-for="item in menuItems"
        :key="item.label"
        class="flex items-center gap-2 px-4 py-2 text-sm rounded cursor-pointer hover:bg-gray-100"
        @click="router.push(item.path)"
      >
        <el-icon :size="16">
          <component :is="item.icon" />
        </el-icon>
        <span>{{ item.label }}</span>
      </div>
    </div>

    <!-- 分隔线 -->
    <div class="my-2 border-t border-gray-200"></div>

    <!-- 退出登录 -->
    <div
      class="flex items-center gap-2 px-10 py-2 text-sm text-red-500 rounded cursor-pointer hover:bg-gray-100"
      @click="handleLogout"
    >
      <el-icon :size="16">
        <SwitchButton />
      </el-icon>
      <span>退出登录</span>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
