<script setup lang="ts">
import { SUGGESTED_PROMPTS } from '@/api/aiChat/type'

defineEmits<{
  (e: 'selectPrompt', prompt: string): void
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center flex-1 px-6 py-12">
    <!-- AI Icon -->
    <div class="mb-8">
      <div
        class="flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 shadow-sm"
      >
        <svg class="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
          />
        </svg>
      </div>
    </div>

    <!-- Welcome text -->
    <div class="text-center mb-10">
      <h1 class="text-2xl font-semibold text-gray-900 mb-3">
        你好，我是 AI 助手
      </h1>
      <p class="text-gray-500 max-w-sm leading-relaxed">
        我可以帮助你解答问题、提供建议、协助创作。有什么我可以帮助你的吗？
      </p>
    </div>

    <!-- Suggested prompts -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
      <button
        v-for="(prompt, index) in SUGGESTED_PROMPTS"
        :key="index"
        @click="$emit('selectPrompt', prompt.text)"
        class="group w-full text-left px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-700 hover:border-blue-600 hover:text-blue-600 transition-colors duration-200"
      >
        <span class="text-sm">{{ prompt.text }}</span>
      </button>
    </div>
  </div>
</template>
