<template>
  <div class="flex h-screen overflow-hidden">
    <!-- 侧边栏 - 聊天列表 -->
    <aside
      class="flex flex-col hidden transition-all duration-300 ease-in-out bg-white border-r border-gray-200 w-80 md:flex"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- 标题 -->
      <div class="p-4 border-b border-gray-200">
        <h1 class="text-xl font-semibold text-gray-800">聊天列表</h1>
      </div>

      <!-- 智能AI区域 -->
      <!-- <div class="p-4 border-b border-gray-200">
        <h2 class="mb-3 text-sm font-medium text-gray-500">智能AI</h2>
        <div
          class="flex items-center p-3 transition-colors bg-gray-100 rounded-lg cursor-pointer"
          :class="currentChatId === 'ai' ? 'bg-blue-50' : ''"
          @click="selectChat('ai')"
        >
          <div
            class="flex items-center justify-center w-10 h-10 font-medium text-white bg-blue-500 rounded-full"
          >
            AI
          </div>
          <div class="flex-1 ml-3">
            <p class="text-sm font-medium text-gray-800">智能AI聊天</p>
            <p class="text-xs text-gray-500">我是您的专属助手</p>
          </div>
        </div>
      </div> -->

      <!-- 聊天列表 -->
      <div class="flex-1 overflow-y-auto">
        <div
          v-for="chat in chatStore.chatUserList"
          :key="chat.uid"
          class="flex items-center p-3 mr-2 transition-colors rounded-lg cursor-pointer hover:bg-gray-100"
          :class="currentChatId === chat.uid ? 'bg-blue-50' : ''"
          @click="selectChat(chat.uid)"
        >
          <div
            class="flex items-center justify-center w-10 h-10 overflow-hidden font-medium text-white rounded-full"
          >
            <img
              v-if="chat.avatar"
              :src="chat.avatar"
              :alt="chat.username"
              class="object-cover w-full h-full"
            />
            <span v-else>{{ chat.username?.charAt(0) || '?' }}</span>
          </div>
          <div class="flex-1 ml-3 truncate">
            <p class="text-sm font-medium text-gray-800">{{ chat.username }}</p>
            <p class="text-xs text-gray-500 truncate">{{ chat.content }}</p>
          </div>
          <div v-if="chat.count > 0" class="w-2 h-2 bg-red-500 rounded-full"></div>
        </div>

        <!-- 暂无聊天 -->
        <div
          v-if="chatStore.chatUserList.length === 0 && !chatStore.loading"
          class="py-8 text-sm text-center text-gray-400"
        >
          暂无聊天记录
        </div>
      </div>
    </aside>

    <!-- 主聊天区域 -->
    <main class="flex flex-col flex-1">
      <!-- 聊天头部 -->
      <header class="flex items-center justify-between h-16 px-4 bg-white border-b md:px-6">
        <button class="p-2 rounded-full md:hidden hover:bg-gray-100" @click="toggleSidebar">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-5 h-5 text-gray-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
        <div class="flex items-center">
          <div
            class="flex items-center justify-center w-8 h-8 overflow-hidden text-sm font-medium text-white rounded-full"
          >
            <img
              v-if="currentChatUser?.avatar"
              :src="currentChatUser.avatar"
              :alt="currentChatUser.username"
              class="object-cover w-full h-full"
            />
            <span v-else>{{ currentChatName.charAt(0) }}</span>
          </div>
          <h2 class="ml-3 text-sm font-medium text-gray-800 md:text-base">{{ currentChatName }}</h2>
        </div>
      </header>

      <!-- 聊天消息区域 -->
      <div
        ref="messageContainer"
        class="flex-1 overflow-y-auto p-6 pb-0 bg-gray-50 rounded-3xl max-w-full max-h-[700px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
      >
        <!-- 加载中 -->
        <div
          v-if="chatStore.loading && chatStore.chatRecords.length === 0"
          class="py-12 text-center text-gray-400"
        >
          加载中...
        </div>

        <div v-else class="space-y-4">
          <!-- 消息气泡 -->
          <div
            v-for="(message, index) in displayMessages"
            :key="index"
            class="flex flex-col"
          >
            <!-- 时间戳（居中显示） -->
            <div
              v-if="message.showTime"
              class="text-center text-xs text-gray-400 my-2"
            >
              <span class="bg-gray-200 px-2 py-1 rounded">{{ message.time }}</span>
            </div>

            <!-- 消息行 -->
            <div
              class="flex"
              :class="message.isMe ? 'justify-end' : 'justify-start'"
            >
              <div
                class="flex items-start space-x-3 max-w-[75%]"
                :class="message.isMe ? 'flex-row-reverse space-x-reverse' : ''"
              >
                <!-- 头像 -->
                <div class="flex-shrink-0 pt-1">
                  <div class="w-10 h-10 overflow-hidden rounded-full">
                    <img
                      v-if="message.avatar"
                      :src="message.avatar"
                      alt=""
                      class="object-cover w-full h-full"
                    />
                    <div
                      v-else
                      class="flex items-center justify-center w-full h-full font-medium text-white"
                    >
                      {{ message.senderName?.charAt(0) || '?' }}
                    </div>
                  </div>
                </div>

                <!-- 消息内容 -->
                <div class="flex flex-col max-w-[70%]">
                  <!-- 发送者名称 -->
                  <div
                    class="px-1 mb-1 text-xs text-gray-500"
                    :class="message.isMe ? 'text-right' : 'text-left'"
                  >
                    {{ message.isMe ? '我' : message.senderName }}
                  </div>

                  <!-- 消息气泡 -->
                  <div
                    :class="[
                      'px-4 text-nowrap py-3 rounded-2xl shadow-sm transition-all duration-200',
                      message.isMe
                        ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-none'
                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-200',
                      'hover:shadow-md',
                    ]"
                  >
                    <div class="text-sm leading-relaxed break-words">
                      {{ message.content }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区域 - 固定在底部 -->
      <div
        class="flex-shrink-0 pt-4 bg-gradient-to-t from-slate-50/95 to-white/90 backdrop-blur-xl"
      >
        <div class="w-full">
          <!-- 输入容器 - 玻璃态效果 -->
          <div
            class="relative flex items-end gap-2 p-2 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl shadow-[0_8px_32px_rgba(99,102,241,0.08)] transition-all duration-300 hover:shadow-[0_12px_40px_rgba(99,102,241,0.12)] hover:border-indigo-100/60"
          >
            <!-- 左侧工具栏 -->

            <!-- 输入框 -->
            <div class="flex-1 min-w-0">
              <el-input
                v-model="newMessage"
                type="textarea"
                placeholder="说点什么..."
                :rows="1"
                :autosize="{ minRows: 1, maxRows: 5 }"
                class="message-input"
                @keydown.enter.exact.prevent="sendMessage"
                @keyup.enter.exact.prevent
              />
            </div>

            <!-- 发送按钮 -->
            <button
              class="relative flex-shrink-0 p-3 text-white transition-all duration-300 group rounded-xl disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
              :class="
                newMessage.trim() && currentChatId !== 'ai'
                  ? 'bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0'
                  : 'bg-gray-300 cursor-not-allowed'
              "
              @click="sendMessage"
              :disabled="!newMessage.trim() || currentChatId === 'ai'"
            >
              <!-- 按钮光效 -->
              <div
                v-if="newMessage.trim() && currentChatId !== 'ai'"
                class="absolute inset-0 transition-opacity duration-300 opacity-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent group-hover:opacity-100"
              ></div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="relative w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"
                />
              </svg>
            </button>
          </div>

          <!-- 底部提示 -->
          <div class="flex items-center justify-center gap-4 mt-2 text-xs text-gray-400">
            <span class="flex items-center gap-1">
              <kbd
                class="px-1.5 py-0.5 text-[10px] font-medium bg-gray-100 border border-gray-200 rounded shadow-sm"
                >Enter</kbd
              >
              发送
            </span>
            <span class="flex items-center gap-1">
              <kbd
                class="px-1.5 py-0.5 text-[10px] font-medium bg-gray-100 border border-gray-200 rounded shadow-sm"
                >Shift</kbd
              >
              +
              <kbd
                class="px-1.5 py-0.5 text-[10px] font-medium bg-gray-100 border border-gray-200 rounded shadow-sm"
                >Enter</kbd
              >
              换行
            </span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped lang="scss">
/* 自定义滚动条样式 */
.scrollbar-thin::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 2px;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f1f1;
}

/* 消息输入框样式 */
.message-input {
  :deep(.el-textarea__inner) {
    background: transparent;
    border: none;
    box-shadow: none;
    resize: none;
    font-size: 15px;
    line-height: 1.5;
    padding: 8px 4px;
    color: #1f2937;
    font-weight: 400;
    letter-spacing: 0.01em;

    &::placeholder {
      color: #9ca3af;
      font-weight: 300;
    }

    &:focus {
      outline: none;
      box-shadow: none;
    }
  }
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useChatStore } from '@/stores/chatStore'
import { useUserStore } from '@/stores/userStore'

const route = useRoute()
const chatStore = useChatStore()
const userStore = useUserStore()

// 状态管理
const sidebarOpen = ref(false)
const newMessage = ref('')
const currentChatId = ref<string>('') // 当前聊天对象 UID，空字符串表示未选择
const messageContainer = ref<HTMLElement | null>(null)

// 临时用户信息（用于从其他页面跳转过来的新聊天）
const tempChatUser = ref<{ uid: string; username: string; avatar: string } | null>(null)

// AI 聊天消息
const aiMessages = ref<Array<{ sender: string; content: string; time: string }>>([
  { sender: '智能AI', content: '您好！我是您的专属助手，有什么可以帮助您的吗？', time: '刚刚' },
])

// 当前聊天用户信息
const currentChatUser = computed(() => {
  if (currentChatId.value === 'ai') return null
  // 优先从聊天列表查找
  const found = chatStore.chatUserList.find((user) => user.uid === currentChatId.value)
  if (found) return found
  // 否则使用临时用户信息
  if (tempChatUser.value && tempChatUser.value.uid === currentChatId.value) {
    return tempChatUser.value
  }
  return null
})

// 当前聊天名称
const currentChatName = computed(() => {
  if (currentChatId.value === 'ai') return '智能AI'
  return currentChatUser.value?.username || '聊天'
})

// 格式化时间（参考微信显示逻辑）
const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()

  const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.floor((today.getTime() - dateDay.getTime()) / (1000 * 60 * 60 * 24))

  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const timeStr = `${hours}:${minutes}`

  // 当天
  if (diffDays === 0) {
    return timeStr
  }

  // 昨天
  if (diffDays === 1) {
    return `昨天 ${timeStr}`
  }

  // 本周内（2-6天前且在周内）
  const dayOfWeek = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
  if (diffDays < 7 && date.getDay() < now.getDay()) {
    return `${dayOfWeek} ${timeStr}`
  }

  const month = date.getMonth() + 1
  const day = date.getDate()

  // 今年
  if (date.getFullYear() === now.getFullYear()) {
    return `${month}月${day}日 ${timeStr}`
  }

  // 往年
  return `${date.getFullYear()}年${month}月${day}日`
}

// 显示的消息列表
const displayMessages = computed(() => {
  const TIME_GAP = 5 * 60 * 1000 // 5分钟阈值

  if (currentChatId.value === 'ai') {
    // AI 消息没有 timestamp，只在第一条消息显示时间
    return aiMessages.value.map((msg, index) => ({
      content: msg.content,
      time: msg.time,
      showTime: index === 0,
      isMe: msg.sender === 'me',
      senderName: msg.sender === 'me' ? '我' : msg.sender,
      avatar: '',
    }))
  }

  const myUid = userStore.getUserId()
  const records = chatStore.chatRecords
  return records.map((record, index) => {
    const prevTimestamp = index > 0 ? records[index - 1].timestamp : 0
    return {
      content: record.content,
      time: formatTime(record.timestamp),
      showTime: index === 0 || record.timestamp - prevTimestamp > TIME_GAP,
      isMe: record.sendUid === myUid,
      senderName: record.sendUid === myUid ? '我' : currentChatUser.value?.username || '对方',
      avatar: record.sendUid === myUid ? userStore.getAvatar() : currentChatUser.value?.avatar || '',
    }
  })
})

// 切换侧边栏
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

// 选择聊天
const selectChat = async (id: string) => {
  currentChatId.value = id

  // 加载聊天记录
  if (id !== 'ai') {
    chatStore.setCurrentChatUser(id)
    await chatStore.fetchChatRecords(id)
    scrollToBottom()
  }

  // 在移动设备上选择聊天后关闭侧边栏
  if (window.innerWidth < 768) {
    sidebarOpen.value = false
  }
}

// 发送消息
const sendMessage = async () => {
  const message = newMessage.value.trim()
  if (!message) return

  // AI 聊天
  if (currentChatId.value === 'ai') {
    const now = new Date()
    const hours = now.getHours().toString().padStart(2, '0')
    const minutes = now.getMinutes().toString().padStart(2, '0')
    const time = `${hours}:${minutes}`

    aiMessages.value.push({
      sender: 'me',
      content: message,
      time,
    })

    newMessage.value = ''

    // AI 回复模拟
    setTimeout(() => {
      aiMessages.value.push({
        sender: '智能AI',
        content: '感谢您的消息，我会尽快回复您。',
        time: `${hours}:${minutes}`,
      })
      scrollToBottom()
    }, 1000)
    return
  }

  // 真实聊天
  const myUid = userStore.getUserId()
  const acceptUid = currentChatId.value

  if (!myUid || !acceptUid) return

  newMessage.value = ''

  // 发送消息
  await chatStore.sendMessage(myUid, acceptUid, message)
  scrollToBottom()
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight
    }
  })
}

// 监听 WebSocket 新消息
watch(
  () => chatStore.currentMessage,
  (newMsg) => {
    if (newMsg && newMsg.sendUid === currentChatId.value) {
      scrollToBottom()
      chatStore.clearCurrentMessage()
    }
  },
)

// 初始化
onMounted(async () => {
  // 加载聊天用户列表
  await chatStore.fetchChatUserList()

  // 检查 URL 参数，如果有 uid 则自动选择该聊天对象
  const targetUid = route.query.uid as string
  const targetUsername = route.query.username as string
  const targetAvatar = route.query.avatar as string

  if (targetUid) {
    // 检查是否在已有聊天列表中
    const exists = chatStore.chatUserList.find((u) => u.uid === targetUid)
    if (exists) {
      await selectChat(targetUid)
    } else {
      // 不在列表中，设置临时用户信息
      tempChatUser.value = {
        uid: targetUid,
        username: targetUsername || '用户',
        avatar: targetAvatar || '',
      }
      currentChatId.value = targetUid
    }
  } else if (chatStore.chatUserList.length > 0) {
    // 如果有聊天用户，默认选中第一个
    await selectChat(chatStore.chatUserList[0].uid)
  }
})

// 监听窗口大小变化，在桌面端自动展开侧边栏
window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) {
    sidebarOpen.value = true
  } else {
    sidebarOpen.value = false
  }
})

// 初始化侧边栏状态
if (window.innerWidth >= 768) {
  sidebarOpen.value = true
}
</script>

<style scoped>
/* 滚动条美化 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background-color: rgba(156, 163, 175, 0.8);
}
</style>
