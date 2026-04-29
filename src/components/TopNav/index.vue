<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { useChatStore } from '@/stores/chatStore'
import { getWebSocket, closeWebSocket } from '@/utils/websocket'
import SelectBox from './select.vue'
import MessageBox from './messageBox.vue'
import SearchSuggest from './SearchSuggest.vue'

defineOptions({ name: 'TopNav' })

const value = ref('')
const router = useRouter()

// 搜索处理
const handleSearch = (searchKeyword?: string | Event) => {
  // 如果是事件对象，使用当前输入框的值
  let keyword: string
  if (typeof searchKeyword === 'string') {
    keyword = searchKeyword
  } else {
    keyword = value.value.trim()
  }

  if (!keyword) return

  // 添加到搜索历史
  searchSuggestRef.value?.addToHistory(keyword)

  // 关闭搜索面板
  showSearchSuggest.value = false

  router.push({ path: '/search', query: { keyword } })
}

// 打开搜索面板
const openSearchSuggest = () => {
  showSearchSuggest.value = true
}

// 关闭搜索面板
const closeSearchSuggest = () => {
  showSearchSuggest.value = false
}
const userStore = useUserStore()
const notificationStore = useNotificationStore()
const chatStore = useChatStore()
const showMenu = ref(false)
const showMessage = ref(false)
const showSearchSuggest = ref(false)

// SearchSuggest 组件引用
const searchSuggestRef = ref<InstanceType<typeof SearchSuggest> | null>(null)

// MessageBox 组件引用
const messageBoxRef = ref<InstanceType<typeof MessageBox> | null>(null)

// 计算显示的未读数量（最多显示99）
const displayUnreadCount = computed(() => {
  return notificationStore.totalUnread > 99 ? '99+' : notificationStore.totalUnread.toString()
})

// 是否显示角标
const showBadge = computed(() => {
  return notificationStore.totalUnread > 0
})

const toggleMessage = () => {
  showMessage.value = !showMessage.value
  // 打开消息框时加载通知列表
  if (showMessage.value) {
    messageBoxRef.value?.loadNotifications()
  }
}

// 点击外部关闭消息框和搜索面板
const handleClickOutside = (event: MouseEvent) => {
  const messageIcon = document.querySelector('.message-icon')
  if (messageIcon && !messageIcon.contains(event.target as Node)) {
    showMessage.value = false
  }

  // 关闭搜索面板
  const searchWrapper = document.querySelector('.search-wrapper')
  if (searchWrapper && !searchWrapper.contains(event.target as Node)) {
    showSearchSuggest.value = false
  }
}

// WebSocket 连接管理
let wsHandlerRegistered = false

const connectWebSocket = () => {
  const uid = userStore.getUserId()
  if (!uid) return

  const ws = getWebSocket(uid)
  ws.connect() // 显式调用 connect() 建立 WebSocket 连接

  // 只注册一次监听器，避免重复
  if (!wsHandlerRegistered) {
    // 监听通知计数消息 (msgType: 0)
    ws.on(0, async (message) => {
      console.log('[TopNav] 收到 WebSocket 消息:', message)
      // 先刷新通知列表，再更新计数
      await refreshNotifications()
      notificationStore.handleWSMessage(message)
    })

    // 监听连接成功事件 (msgType: -1, type: 'connected')
    ws.on(-1, (data) => {
      if (data.type === 'connected') {
        console.log('[TopNav] WebSocket 已连接，刷新通知')
        // 连接成功后，刷新通知列表和计数
        refreshNotifications()
      }
    })

    // 监听聊天消息 (msgType: 1)
    ws.on(1, (message) => {
      console.log('[TopNav] 收到聊天消息:', message)
      chatStore.handleChatMessage(message)
    })

    // 监听聊天用户列表更新 (msgType: 5)
    ws.on(5, (message) => {
      console.log('[TopNav] 收到聊天用户列表更新:', message)
      chatStore.handleUserListUpdate(message.content)
    })

    wsHandlerRegistered = true
  }
}

// 刷新通知数据
const refreshNotifications = async () => {
  await notificationStore.fetchCountMessage()
}

const disconnectWebSocket = () => {
  closeWebSocket()
}

// 监听登录状态变化
watch(
  () => userStore.isAuthenticated,
  (isAuthenticated) => {
    if (isAuthenticated) {
      connectWebSocket()
    } else {
      disconnectWebSocket()
    }
  },
  { immediate: true },
)

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  disconnectWebSocket()
})
</script>

<template>
  <!-- 顶部导航栏组件 -->
  <div class="top-nav">
    <header class="flex justify-between items-center h-[72px] leading-[72px]">
      <div class="flex logo">
        <a href="#" class="self-center w-16">
          <img src="../../assets/images/logo2.png" alt="" />
        </a>
        <p class="text-[#6DC1F9] cursor-pointer">知校</p>
      </div>

      <!-- 搜索框组件 -->
      <div class="search-wrapper relative self-center ml-8">
        <div
          class="search-container w-[533px] bg-[var(--color-bg)] pl-3 pr-3 rounded-full h-10 leading-10 flex"
        >
          <el-input
            v-model="value"
            class="self-center w-full search-input"
            placeholder="请输入搜索内容"
            clearable
            @focus="openSearchSuggest"
            @keyup.enter="handleSearch"
          >
          </el-input>
          <div
            class="flex items-center justify-center w-10 h-10 cursor-pointer input-button"
            @click="handleSearch"
          >
            <el-icon :size="20">
              <Search />
            </el-icon>
          </div>
        </div>

        <!-- 搜索建议面板 -->
        <SearchSuggest
          ref="searchSuggestRef"
          :show="showSearchSuggest"
          @close="closeSearchSuggest"
          @search="handleSearch"
        />
      </div>

      <!-- 右菜单 -->
      <div class="right-menu flex items-center text-[var(--color-secondary)] cursor-pointer">
        <div
          class="login hover:bg-[var(--color-bg)] rounded-full h-10 leading-10 self-center px-4"
          @click="router.push('/login')"
          v-if="!userStore.isAuthenticated"
        >
          <span>登录</span>
        </div>
        <div
          v-else
          class="relative flex items-center justify-center group"
          @mouseenter="showMenu = true"
          @mouseleave="showMenu = false"
        >
          <div
            class="cursor-pointer avatar-container group-hover:scale-[2] group-hover:translate-x-[-36px] group-hover:translate-y-[20px] transition-transform duration-300"
          >
            <img
              :src="userStore.userInfo?.avatar || '../../assets/images/头像.jpg'"
              alt=""
              class="avatar-img"
            />
          </div>
          <SelectBox
            v-show="showMenu"
            class="absolute top-[65px] right-1/2 translate-x-[105px] z-50"
          />
        </div>
        <!-- 消息 -->
        <div
          v-if="userStore.isAuthenticated"
          class="message-icon pl-5 pr-[4px] relative"
          @click="toggleMessage"
        >
          <svg
            t="1771743099786"
            class="icon"
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="4909"
            width="26"
            height="26"
          >
            <path
              d="M512 212l48.8 12c101.6 24.8 176 117.6 176 220.8v254.4l18.4 18.4 24.8 25.6h-536l24.8-25.6 18.4-18.4V444.8c0-103.2 73.6-196.8 176-220.8l48.8-12M512 64c-36.8 0-64 30.4-64 68v30.4C320.8 192 223.2 307.2 223.2 444.8v228.8L136 763.2v44.8h752v-44.8l-87.2-89.6V444.8c0-137.6-97.6-252.8-224.8-283.2v-28.8c0-32-17.6-60.8-48-67.2-5.6-1.6-11.2-1.6-16-1.6z m88 808H424c0 49.6 38.4 88 88 88s88-38.4 88-88z"
              p-id="4910"
              fill="#707070"
            ></path>
          </svg>
          <!-- 数字角标 -->
          <div v-if="showBadge" class="message-badge">{{ displayUnreadCount }}</div>

          <!-- 消息弹窗 -->
          <MessageBox
            ref="messageBoxRef"
            v-show="showMessage"
            class="absolute top-[35px] left-1/2 -translate-x-1/2 z-50"
          />
        </div>
        <div
          class="creator-center hover:bg-[var(--color-bg)] rounded-full h-10 leading-10 self-center px-4"
        >
          <span><a href="http://localhost/login?redirect=/index">创作者中心</a></span>
        </div>
      </div>
    </header>
  </div>
</template>

<style lang="scss" scoped>
/* 隐藏 el-autocomplete 的边框 */
.top-nav {
  .search-container {
    @include clear-border;
  }
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
}

.avatar-container {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #e8dada;
  overflow: hidden;
  display: inline-block;
  cursor: pointer;
  transition: transform 0.3s ease;
  z-index: 99;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-icon {
  position: relative;
}

.message-badge {
  position: absolute;
  top: -7px;
  right: -3px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background-color: #ff4d4f;
  color: #fff;
  font-size: 12px;
  line-height: 16px;
  text-align: center;
  border-radius: 8px;
  border: 1px solid #fff;
}
</style>
