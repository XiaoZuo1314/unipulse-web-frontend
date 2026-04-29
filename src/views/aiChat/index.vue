<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch, onUnmounted } from 'vue'
import { useAiChatStore } from '@/stores/aiChatStore'
import AIWelcome from './components/AIWelcome.vue'
import ChatMessage from './components/ChatMessage.vue'
import ChatInput from './components/ChatInput.vue'
import ChatHistory from './components/ChatHistory.vue'
import TypingIndicator from './components/TypingIndicator.vue'

const aiChatStore = useAiChatStore()

// UI state
const sidebarOpen = ref(false)
const messageContainer = ref<HTMLElement | null>(null)

// Computed
const showWelcome = computed(() => {
  return !aiChatStore.currentSessionId && aiChatStore.messages.length === 0
})

// Methods
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

const handleNewChat = () => {
  aiChatStore.createNewSession()
  if (window.innerWidth < 768) {
    sidebarOpen.value = false
  }
}

const handleSelectSession = (id: string) => {
  aiChatStore.selectSession(id)
  if (window.innerWidth < 768) {
    sidebarOpen.value = false
  }
  scrollToBottom()
}

const handleDeleteSession = async (id: string) => {
  await aiChatStore.deleteSession(id)
}

const handleSend = async (content: string) => {
  const success = await aiChatStore.sendMessage(content)
  if (success) {
    scrollToBottom()
  }
}

const handleSelectPrompt = (prompt: string) => {
  handleSend(prompt)
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight
    }
  })
}

// Watch for new messages
watch(
  () => aiChatStore.messages.length,
  () => {
    scrollToBottom()
  },
)

// Handle window resize
const handleResize = () => {
  if (window.innerWidth >= 768) {
    sidebarOpen.value = true
  } else {
    sidebarOpen.value = false
  }
}

// Initialize
onMounted(async () => {
  await aiChatStore.fetchSessions()
  if (window.innerWidth >= 768) {
    sidebarOpen.value = true
  }
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-gray-50">
    <!-- Mobile overlay -->
    <Transition name="fade">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-40 bg-black/10 md:hidden"
        @click="sidebarOpen = false"
      ></div>
    </Transition>

    <!-- Sidebar -->
    <aside
      class="fixed z-50 h-full transition-all duration-300 ease-out bg-white border-r border-gray-200 md:relative"
      :class="
        sidebarOpen
          ? 'translate-x-0 w-72 md:w-72 lg:w-80'
          : '-translate-x-full md:translate-x-0 md:w-0 md:overflow-hidden'
      "
    >
      <ChatHistory
        :sessions="aiChatStore.sortedSessions"
        :current-session-id="aiChatStore.currentSessionId"
        @new-chat="handleNewChat"
        @select-session="handleSelectSession"
        @delete-session="handleDeleteSession"
      />
    </aside>

    <!-- Main content -->
    <main class="flex flex-col flex-1 min-w-0 bg-white">
      <!-- Header -->
      <header
        class="flex items-center justify-between px-4 bg-white border-b border-gray-200 h-14 md:px-6"
      >
        <div class="flex items-center gap-3">
          <!-- Mobile menu button -->
          <button
            class="p-2 -ml-2 transition-colors rounded-lg hover:bg-gray-100 md:mr-1"
            @click="toggleSidebar"
          >
            <svg
              class="w-5 h-5 text-gray-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                v-if="!sidebarOpen"
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
              <path
                v-else
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <!-- Title -->
          <div class="flex items-center gap-2.5">
            <div class="flex items-center justify-center bg-blue-600 rounded-lg w-7 h-7">
              <svg
                class="w-4 h-4 text-white"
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
            <h1 class="text-base font-semibold text-gray-900">校园社交智能助手</h1>
          </div>
        </div>

        <!-- New chat button (desktop) -->
        <button
          @click="handleNewChat"
          class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          新对话
        </button>
      </header>

      <!-- Chat area -->
      <div ref="messageContainer" class="flex-1 overflow-y-auto">
        <div class="flex max-w-3xl min-h-full px-4 py-6 mx-auto md:px-6 lg:px-8">
          <!-- Welcome page -->
          <AIWelcome v-if="showWelcome" @select-prompt="handleSelectPrompt" class="flex-1" />

          <!-- Messages -->
          <div v-else class="w-full">
            <ChatMessage
              v-for="message in aiChatStore.messages"
              :key="message.id"
              :message="message"
            />

            <!-- Typing indicator -->
            <TypingIndicator v-if="aiChatStore.isLoading" />
          </div>
        </div>
      </div>

      <!-- Input area -->
      <div class="flex-shrink-0 px-4 py-4 border-t md:px-6 lg:px-8">
        <div class="max-w-3xl mx-auto">
          <ChatInput :loading="aiChatStore.isLoading" @send="handleSend" />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Custom scrollbar */
main::-webkit-scrollbar {
  width: 6px;
}

main::-webkit-scrollbar-track {
  background: transparent;
}

main::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

main::-webkit-scrollbar-thumb:hover {
  background-color: rgba(0, 0, 0, 0.2);
}
</style>
