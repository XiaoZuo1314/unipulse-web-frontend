<template>
  <div class="flex h-screen  overflow-hidden">
    <!-- 侧边栏 - 聊天列表 -->
    <aside
      class="w-80 bg-white border-r border-gray-200 flex flex-col hidden md:flex transition-all duration-300 ease-in-out"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'">
      <!-- 标题 -->
      <div class="p-4 border-b border-gray-200">
        <h1 class="text-xl font-semibold text-gray-800">聊天列表</h1>
      </div>

      <!-- 智能AI区域 -->
      <div class="p-4 border-b border-gray-200">
        <h2 class="text-sm font-medium text-gray-500 mb-3">智能AI</h2>
        <div class="flex items-center p-3 rounded-lg bg-gray-100 cursor-pointer transition-colors"
          :class="currentChatId === 0 ? 'bg-blue-50' : ''" @click="selectChat(0)">
          <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">AI
          </div>
          <div class="ml-3 flex-1">
            <p class="text-sm font-medium text-gray-800">智能AI聊天</p>
            <p class="text-xs text-gray-500">我是您的专属助手</p>
          </div>
          <div class="w-2 h-2 rounded-full bg-red-500"></div>
        </div>
      </div>

      <!-- 聊天列表 -->
      <div class="flex-1 overflow-y-auto">
        <div v-for="(chat, index) in chatList" :key="index"
          class="flex items-center p-3 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors mr-2"
          :class="currentChatId === chat.id ? 'bg-blue-50' : ''" @click="selectChat(chat.id)">
          <div class="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
            {{ chat.name.charAt(0) }}
          </div>
          <div class="ml-3 flex-1 truncate">
            <p class="text-sm font-medium text-gray-800">{{ chat.name }}</p>
            <p class="text-xs text-gray-500 ">{{ chat.lastMessage }}</p>
          </div>
          <div v-if="chat.unread" class="w-2 h-2 rounded-full bg-red-500"></div>
        </div>
      </div>
    </aside>

    <!-- 主聊天区域 -->
    <main class="flex-1 flex flex-col ">
      <!-- 聊天头部 -->
      <header class="h-16 bg-white border-b  flex items-center justify-between px-4 md:px-6">
        <button class="md:hidden p-2 rounded-full hover:bg-gray-100" @click="toggleSidebar">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div class="flex items-center">
          <div class="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
            {{ currentChat.name.charAt(0) }}
          </div>
          <h2 class="ml-3 text-sm font-medium text-gray-800 md:text-base">{{ currentChat.name }}</h2>
          <span v-if="currentChat.online" class="ml-2 w-2 h-2 rounded-full bg-green-500"></span>
        </div>
      </header>

      <!-- 聊天消息区域 -->
      <div
        class="overflow-y-auto p-6 bg-gray-50 mb-6 rounded-3xl max-w-[928px] max-h-[700px] min-h-[700px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        <div class="space-y-6 ">
          <!-- 消息气泡 -->
          <div v-for="(message, index) in currentChat.messages" :key="index" class="flex"
            :class="message.sender === 'me' ? 'justify-end' : 'justify-start'">
            <div class="flex items-start space-x-3 max-w-[75%]"
              :class="message.sender === 'me' ? 'flex-row-reverse space-x-reverse' : ''">
              <!-- 头像 -->
              <div class="flex-shrink-0 pt-1">
                <div class="w-10 h-10 rounded-full overflow-hidden" v-if="message.sender !== 'me'">
                  <img src="../../assets/images/头像.jpg" alt="">
                </div>
                <div class="w-10 h-10 rounded-full overflow-hidden" v-else>
                  <img src="../../assets/images/头像.jpg" alt="">
                </div>
              </div>

              <!-- 消息内容 -->
              <div class="flex flex-col max-w-[70%]">
                <!-- 发送者名称 -->
                <div class="text-xs text-gray-500 mb-1 px-1"
                  :class="message.sender === 'me' ? 'text-right' : 'text-left'">
                  {{ message.sender === 'me' ? '我' : message.sender }}
                </div>

                <!-- 消息气泡 -->
                <div :class="[
                  'relative px-4 py-3 rounded-2xl shadow-sm transition-all duration-200',
                  message.sender === 'me'
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-none'
                    : 'bg-white text-gray-800 rounded-tl-none border border-gray-200',
                  'hover:shadow-md'
                ]">
                  <div class="text-sm leading-relaxed break-words">
                    {{ message.content }}
                  </div>

                  <!-- 消息时间戳 -->
                  <div :class="[
                    'absolute text-xs text-gray-400 mt-1',
                    message.sender === 'me'
                      ? '-left-16 top-1/2 transform -translate-y-1/2'
                      : '-right-16 top-1/2 transform -translate-y-1/2'
                  ]">
                    {{ message.time }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="p-4 ">
        <div class="max-w-4xl mx-auto w-full">
          <div class="flex space-x-3 w-full">
            <!-- 输入框 -->
            <div class="flex-1 min-w-0">
              <el-input v-model="newMessage" type="textarea" placeholder="输入消息..." :rows="1"
                :autosize="{ minRows: 1, maxRows: 5 }" class="w-full" @keydown.enter.exact.prevent="sendMessage"
                @keyup.enter.exact.prevent />
            </div>
            <!-- 发送按钮 -->
            <button
              class="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              @click="sendMessage" :disabled="!newMessage.trim()">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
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
</style>

<script setup lang="ts">
import { ref, computed } from 'vue';

// 状态管理
const sidebarOpen = ref(false);
const newMessage = ref('');
const currentChatId = ref(1); // 默认选中第一个聊天

// 聊天数据
const chatList = ref([
  {
    id: 1,
    name: '张三',
    lastMessage: '今天的旅游玩得开心吗',
    unread: true,
    online: true,
    messages: [
      { sender: '张三', content: '今天去哪了', time: '16:08' },
      { sender: 'me', content: '今天去长沙了', time: '16:09' }
    ]
  },
  {
    id: 2,
    name: '王五',
    lastMessage: '今天的旅游好玩吗',
    unread: true,
    online: false,
    messages: [
      { sender: '王五', content: '听说你去旅游了？', time: '昨天' },
      { sender: '王五', content: '今天的旅游好玩吗', time: '10:30' }
    ]
  }
]);

// 智能AI聊天
const aiChat = {
  id: 0,
  name: '智能AI',
  lastMessage: '我是您的专属助手',
  unread: true,
  online: true,
  messages: [
    { sender: '智能AI', content: '您好！我是您的专属助手，有什么可以帮助您的吗？', time: '昨天' }
  ]
};

// 获取当前聊天对象
const currentChat = computed(() => {
  if (currentChatId.value === 0) return aiChat;
  return chatList.value.find(chat => chat.id === currentChatId.value) || chatList.value[0];
});

// 切换侧边栏
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};

// 选择聊天
const selectChat = (id: number) => {
  currentChatId.value = id;
  // 在移动设备上选择聊天后关闭侧边栏
  if (window.innerWidth < 768) {
    sidebarOpen.value = false;
  }
};

// 发送消息
const sendMessage = () => {
  const message = newMessage.value.trim();
  if (!message) return;

  // 获取当前时间
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const time = `${hours}:${minutes}`;

  // 添加消息到当前聊天
  if (currentChatId.value === 0) {
    aiChat.messages.push({
      sender: 'me',
      content: message,
      time
    });
    // AI回复模拟
    setTimeout(() => {
      aiChat.messages.push({
        sender: '智能AI',
        content: '感谢您的消息，我会尽快回复您。',
        time: `${hours}:${minutes}`
      });
    }, 1000);
  } else {
    const chatIndex = chatList.value.findIndex(chat => chat.id === currentChatId.value);
    if (chatIndex !== -1) {
      chatList.value[chatIndex].messages.push({
        sender: 'me',
        content: message,
        time
      });
      // 更新最后一条消息
      chatList.value[chatIndex].lastMessage = message;
    }
  }

  // 清空输入框并重置高度
  newMessage.value = '';
};

// 清空输入
// const clearInput = () => {
//   newMessage.value = '';
// };



// 监听窗口大小变化，在桌面端自动展开侧边栏
window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) {
    sidebarOpen.value = true;
  } else {
    sidebarOpen.value = false;
  }
});

// 初始化
if (window.innerWidth >= 768) {
  sidebarOpen.value = true;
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
