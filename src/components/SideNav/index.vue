<script setup lang="ts">
import { el } from "element-plus/es/locales.mjs"
import { ref, watch } from "vue"
import { useRouter, useRoute } from "vue-router"
defineOptions({ name: 'SideNav' })

const router = useRouter()
const route = useRoute()

// 路径到索引的映射
const pathToIndex: Record<string, number> = {
  '/home': 0,        // 发现
  '/notification': 1, // 通知
  '/message': 2,      // 消息
  '/publish': 3,      // 发布
  '/user': 4,         // 个人中心
}

// 根据当前路由获取激活索引
const getActiveIndex = (): number => {
  return pathToIndex[route.path] ?? 0
}

// 当前激活的导航项索引，根据当前路由初始化
const activeIndex = ref(getActiveIndex())

// 监听路由变化，更新高亮状态
watch(() => route.path, () => {
  activeIndex.value = getActiveIndex()
})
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
  <div class="side-nav w-48 sm:w-56 md:w-64 flex flex-col min-w-0">
    <!-- 可滚动的导航区域 -->
    <div class="side-nav-content overflow-y-auto pt-4 pb-4 scrollbar-hide">
      <!-- 导航项 -->

      <!-- #region -->
      <ul class="side-nav-list px-2">
        <div class="channel-list-content flex flex-col gap-2 ">
          <li
            class="channel-list-item hover:bg-[var(--color-bg)] rounded-full cursor-pointer transition-colors duration-200 text-[var(--color-primary)] font-semibold"
            :class="{ 'bg-[var(--color-bg)] font-medium hover-color': activeIndex === sideList.indexOf(item) }"
            v-for="item in sideList" :key="item.name" @click="goTo(item.name)">
            <div class="flex w-full h-10 sm:h-12 items-center gap-2 sm:gap-3 pl-2 sm:pl-4">
              <div class="side-nav-icon w-5 h-5">
                <el-icon :size="20">
                  <component :is="item.icon" />
                </el-icon>
              </div>
              <span class="text-sm sm:text-base truncate">{{ item.name }}</span>
            </div>
          </li>
        </div>
      </ul>
      <!-- #endregion -->

      <!-- 备案信息放在列表最底部 -->
      <!-- <div class="app-info pt-2 sm:pt-4 px-1 sm:px-2">
          <p class="break-words text-xs sm:text-sm text-gray-500 leading-relaxed">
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
