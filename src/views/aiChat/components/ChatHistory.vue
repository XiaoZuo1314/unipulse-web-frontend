<script setup lang="ts">
import type { AISession } from '@/api/aiChat/type'

defineProps<{
  sessions: AISession[]
  currentSessionId: string
}>()

defineEmits<{
  (e: 'newChat'): void
  (e: 'selectSession', id: string): void
  (e: 'deleteSession', id: string): void
}>()

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } else if (days === 1) {
    return '昨天'
  } else if (days < 7) {
    return `${days}天前`
  } else {
    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
  }
}
</script>

<template>
  <div class="flex flex-col h-full bg-white">
    <!-- Header -->
    <div class="flex-shrink-0 px-4 py-4 border-b border-gray-100">
      <h2 class="text-base font-semibold text-gray-900">历史对话</h2>
    </div>

    <!-- New chat button -->
    <div class="flex-shrink-0 p-3">
      <button
        @click="$emit('newChat')"
        class="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        <span>新对话</span>
      </button>
    </div>

    <!-- Session list -->
    <div class="flex-1 overflow-y-auto px-3 pb-3">
      <!-- Empty state -->
      <div v-if="sessions.length === 0" class="py-12 text-center">
        <svg
          class="w-10 h-10 mx-auto mb-3 text-gray-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <p class="text-sm text-gray-400">暂无对话记录</p>
        <p class="text-xs text-gray-300 mt-1">开始你的第一次对话吧</p>
      </div>

      <!-- Session items -->
      <div v-else class="space-y-1">
        <div
          v-for="session in sessions"
          :key="session.id"
          @click="$emit('selectSession', session.id)"
          class="group relative flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors duration-150"
          :class="
            currentSessionId === session.id
              ? 'bg-blue-50 border-l-2 border-blue-600'
              : 'hover:bg-gray-50 border-l-2 border-transparent'
          "
        >
          <!-- Session icon -->
          <svg
            class="w-4 h-4 flex-shrink-0"
            :class="currentSessionId === session.id ? 'text-blue-600' : 'text-gray-400'"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>

          <!-- Session info -->
          <div class="flex-1 min-w-0">
            <p
              class="text-sm truncate"
              :class="currentSessionId === session.id ? 'text-blue-700 font-medium' : 'text-gray-700'"
            >
              {{ session.title }}
            </p>
            <p class="text-xs text-gray-400 mt-0.5">
              {{ formatTime(session.updatedAt) }}
            </p>
          </div>

          <!-- Delete button -->
          <button
            @click.stop="$emit('deleteSession', session.id)"
            class="flex-shrink-0 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all duration-150"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
