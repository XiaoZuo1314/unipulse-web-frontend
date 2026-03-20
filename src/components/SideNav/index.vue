<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { DotLottieVue } from '@lottiefiles/dotlottie-vue'
defineOptions({ name: 'SideNav' })

const router = useRouter()
const route = useRoute()

// 路径到索引的映射
const pathToIndex: Record<string, number> = {
  '/home': 0, // 发现
  '/notification': 1, // 通知
  '/message': 2, // 消息
  '/ai-chat': 3, // AI助手
  '/publish': 4, // 发布
  '/user': 5, // 个人中心
}

// 根据当前路由获取激活索引
const getActiveIndex = (): number => {
  return pathToIndex[route.path] ?? 0
}

// 当前激活的导航项索引，根据当前路由初始化
const activeIndex = ref(getActiveIndex())

// 监听路由变化，更新高亮状态
watch(
  () => route.path,
  () => {
    activeIndex.value = getActiveIndex()
  },
)
const sideList = ref([
  {
    name: '发现',
    icon: 'House',
  },
  {
    name: '通知',
    icon: 'notification',
  },
  {
    name: '消息',
    icon: 'message',
  },
  {
    name: 'AI助手',
    icon: 'ChatDotRound',
  },
  {
    name: '发布',
    icon: 'notification',
  },
  {
    name: '个人中心',
    icon: 'user',
  },
])

// 点击导航项时跳转
const goTo = (name: string) => {
  if (name === '发现') {
    router.push({
      path: '/home',
    })
  } else if (name === '通知') {
    router.push({
      path: '/notification',
    })
  } else if (name === '消息') {
    router.push({
      path: '/message',
    })
  } else if (name === 'AI助手') {
    router.push({
      path: '/ai-chat',
    })
  } else if (name === '个人中心') {
    router.push({
      path: '/user',
    })
  } else if (name === '发布') {
    router.push({
      path: '/publish',
    })
  }
}
</script>

<template>
  <div class="flex flex-col w-48 min-w-0 side-nav sm:w-56 md:w-64">
    <!-- 可滚动的导航区域 -->
    <div class="pt-4 pb-4 overflow-y-auto side-nav-content scrollbar-hide">
      <!-- 导航项 -->

      <!-- #region -->
      <ul class="px-2 side-nav-list">
        <div class="flex flex-col gap-2">
          <li
            class="channel-list-item hover:bg-[var(--color-bg)] rounded-full cursor-pointer transition-colors duration-200 text-[var(--color-primary)] font-semibold"
            :class="{
              'bg-[var(--color-bg)] font-medium hover-color':
                activeIndex === sideList.indexOf(item),
            }"
            v-for="item in sideList"
            :key="item.name"
            @click="goTo(item.name)"
          >
            <div class="flex items-center w-full h-10 gap-2 pl-2 sm:h-12 sm:gap-3 sm:pl-4">
              <div class="w-5 h-5 side-nav-icon">
                <el-icon :size="20">
                  <component :is="item.icon" />
                </el-icon>
              </div>
              <span class="text-sm truncate sm:text-base">{{ item.name }}</span>
            </div>
          </li>
        </div>

        <div class="px-4 pt-4 lottie-animation">
          <DotLottieVue
            src="/Chatting-Illustration.json"
            autoplay
            loop
            style="width: 100%; height: 150px"
          />
        </div>
      </ul>
      <!-- #endregion -->

      <!-- Lottie 动画 -->

      <!-- 备案信息放在列表最底部 -->
      <!-- <div class="px-1 pt-2 app-info sm:pt-4 sm:px-2">
          <p class="text-xs leading-relaxed text-gray-500 break-words sm:text-sm">
            这是一段文版，这是一段文版这是一段文版这是一段文版这是一段文版这是一段文版这是一段文版这是一段文版这是一段文版这是一段文版这是一段文版</p>
        </div> -->
    </div>
  </div>
</template>

<style lang="scss" scoped>
.side-nav-list,
.channel-list-content {
  height: calc(100vh - 68px - 16px - 72px);
}

.backup-info {
  /* 备案信息样式 */
  opacity: 0.7;
  transition: opacity 0.3s ease;

  &:hover {
    opacity: 1;
  }
}

/* 隐藏滚动条但保留滚动功能 */
.scrollbar-hide {
  scrollbar-width: none;
  /* Firefox */
  -ms-overflow-style: none;
  /* IE 和 Edge */
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
  /* Chrome, Safari 和 Opera */
}
</style>
