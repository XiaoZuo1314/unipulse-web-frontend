<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNotificationStore } from '@/stores/notificationStore'
import { useUserStore } from '@/stores/userStore'
import MessageCategory from './MessageCategory.vue'

const notificationStore = useNotificationStore()
const userStore = useUserStore()

// 是否已加载过数据
const hasLoaded = ref(false)

// 加载通知计数
const loadNotifications = async () => {
  if (hasLoaded.value) return
  await notificationStore.fetchCountMessage()
  hasLoaded.value = true
}

// 全部已读
const markAllRead = async () => {
  const uid = userStore.getUserId()
  await notificationStore.markAllRead(uid)
}

// 消息分类配置
interface MessageCategoryConfig {
  type: string
  name: string
  count: number
}

// 从 notificationStore 获取各类型计数
const messageCategories = computed<MessageCategoryConfig[]>(() => [
  {
    type: 'likeOrCollection',
    name: '点赞/收藏',
    count: notificationStore.likeOrCollectionCount,
  },
  {
    type: 'comment',
    name: '评论',
    count: notificationStore.commentCount,
  },
  {
    type: 'follow',
    name: '关注',
    count: notificationStore.followCount,
  },
])

// 是否显示暂无消息
const showNoMessage = computed(() => {
  return notificationStore.totalUnread === 0
})

// 暴露方法给父组件
defineExpose({
  loadNotifications,
})
</script>

<template>
  <div class="w-[320px] bg-white rounded-lg shadow-xl py-2 leading-none">
    <!-- 标题栏 -->
    <div class="flex items-center justify-between px-4 py-2 border-b rounded-t-lg bg-[#E8F4FC]">
      <span class="text-sm font-medium">消息通知</span>
      <span
        v-if="!showNoMessage"
        class="text-xs text-gray-400 cursor-pointer hover:text-gray-600"
        @click.stop="markAllRead"
      >
        全部已读
      </span>
    </div>

    <!-- 消息列表 -->
    <div class="max-h-[400px] overflow-y-auto">
      <!-- 暂无消息 -->
      <div v-if="showNoMessage" class="py-8 text-sm text-center text-gray-400">暂无消息</div>

      <!-- 消息分类列表 -->
      <template v-for="category in messageCategories" :key="category.type">
        <MessageCategory
          v-if="category.count > 0"
          :name="category.name"
          :count="category.count"
        />
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped>
// 隐藏滚动条但保留功能
.max-h-\[400px\] {
  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #e5e7eb;
    border-radius: 2px;
  }

  &::-webkit-scrollbar-track {
    background-color: transparent;
  }
}
</style>
