<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  disabled?: boolean
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'send', content: string): void
}>()

const inputContent = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const isFocused = ref(false)

// Auto-resize textarea
const adjustHeight = () => {
  const textarea = textareaRef.value
  if (textarea) {
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
  }
}

watch(inputContent, () => {
  adjustHeight()
})

const handleSend = () => {
  const content = inputContent.value.trim()
  if (content && !props.disabled && !props.loading) {
    emit('send', content)
    inputContent.value = ''
    setTimeout(() => {
      const textarea = textareaRef.value
      if (textarea) {
        textarea.style.height = 'auto'
      }
    }, 0)
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

const handleFocus = () => {
  isFocused.value = true
}

const handleBlur = () => {
  isFocused.value = false
}
</script>

<template>
  <div class="space-y-3">
    <div
      class="flex items-end gap-3 p-3 transition-colors duration-200 bg-white rounded-xl"
      style="border: 2px solid #2563EB; box-shadow: 0 0 0 1px #2563EB"
    >
      <!-- Input area -->
      <div class="flex-1 min-w-0">
        <textarea
          ref="textareaRef"
          v-model="inputContent"
          :disabled="disabled"
          :placeholder="loading ? 'AI 正在思考...' : '输入消息...'"
          rows="1"
          class="w-full px-1 py-1.5 text-sm text-gray-800 bg-transparent border-none resize-none focus:outline-none placeholder:text-gray-400 leading-relaxed"
          style="max-height: 120px"
          @keydown="handleKeydown"
          @focus="handleFocus"
          @blur="handleBlur"
        ></textarea>
      </div>

      <!-- Send button -->
      <button
        type="button"
        :disabled="!inputContent.trim() || disabled || loading"
        class="flex-shrink-0 p-2.5 rounded-lg transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        :class="
          inputContent.trim() && !disabled && !loading
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-gray-100 text-gray-400'
        "
        @click="handleSend"
      >
        <!-- Loading spinner -->
        <svg v-if="loading" class="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-dasharray="31.4 31.4"
            class="opacity-25"
          ></circle>
          <path
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            class="opacity-75"
          ></path>
        </svg>

        <!-- Send icon -->
        <svg v-else class="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
          <path
            d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"
          />
        </svg>
      </button>
    </div>

    <!-- Keyboard hints -->
    <div class="flex items-center justify-center gap-6 text-xs text-gray-400">
      <span class="flex items-center gap-1.5">
        <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-gray-500"
          >Enter</kbd
        >
        发送
      </span>
      <span class="flex items-center gap-1.5">
        <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-gray-500"
          >Shift + Enter</kbd
        >
        换行
      </span>
    </div>
  </div>
</template>
