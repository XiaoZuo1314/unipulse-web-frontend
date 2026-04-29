<script setup lang="ts">
import type { AIMessage } from '@/api/aiChat/type'
import { computed } from 'vue'

const props = defineProps<{
  message: AIMessage
}>()

const isUser = computed(() => props.message.role === 'user')

const formattedTime = computed(() => {
  const date = new Date(props.message.timestamp)
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
})
</script>

<template>
  <div class="flex gap-3 mb-4" :class="isUser ? 'flex-row-reverse' : 'flex-row'">
    <!-- Avatar -->
    <div class="flex-shrink-0">
      <div
        v-if="isUser"
        class="flex items-center justify-center w-8 h-8 text-xs font-medium text-white bg-blue-600 rounded-full"
      >
        我
      </div>
      <div
        v-else
        class="flex items-center justify-center w-8 h-8 text-white bg-blue-600 rounded-xl"
      >
        <svg
          class="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
          />
        </svg>
      </div>
    </div>

    <!-- Message bubble -->
    <div
      class="flex flex-col max-w-[75%] sm:max-w-[65%]"
      :class="isUser ? 'items-end' : 'items-start'"
    >
      <!-- Content -->
      <div
        class="px-4 py-2 rounded-2xl"
        :class="
          isUser
            ? 'bg-blue-600 text-white rounded-br-md'
            : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'
        "
      >
        <div class="text-sm leading-relaxed break-words whitespace-pre-wrap">
          {{ message.content }}
        </div>
      </div>

      <!-- Timestamp -->
      <span class="text-xs text-gray-400 mt-1.5 px-1">
        {{ formattedTime }}
      </span>
    </div>
  </div>
</template>
