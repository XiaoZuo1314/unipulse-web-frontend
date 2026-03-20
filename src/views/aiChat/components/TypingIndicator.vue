<script setup lang="ts">
// AI typing indicator
</script>

<template>
  <div class="flex gap-3 mb-4">
    <!-- AI Avatar -->
    <div class="flex-shrink-0">
      <div class="flex items-center justify-center w-8 h-8 rounded-xl bg-blue-600 text-white">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
          />
        </svg>
      </div>
    </div>

    <!-- Typing indicator bubble -->
    <div class="flex items-center">
      <div class="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-200">
        <div class="flex items-center gap-1">
          <span
            v-for="i in 3"
            :key="i"
            class="w-2 h-2 rounded-full bg-gray-400"
            :style="{ animationDelay: `${(i - 1) * 0.15}s` }"
          ></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
span {
  animation: bounce 1.4s ease-in-out infinite;
}

@keyframes bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}
</style>
