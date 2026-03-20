<script lang="ts" setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '@/components/NavBar/index.vue'
import {
  getCommentNotices,
  getLikeOrCollectionNotices,
  getFollowerNotices,
  formatRelativeTime,
  type CommentNotice,
  type LikeOrCollectionNotice,
  type FollowerNotice,
} from '@/api/notification/notification'

const router = useRouter()
const activeCategory = ref('1')
const loading = ref(false)

// 评论通知数据
const commentNotifications = ref<CommentNotice[]>([])

// 赞和收藏通知数据
const likeNotifications = ref<LikeOrCollectionNotice[]>([])

// 新增关注通知数据
const followNotifications = ref<FollowerNotice[]>([])

// 获取评论通知
const fetchCommentNotices = async () => {
  loading.value = true
  try {
    const res = await getCommentNotices(1, 20)
    if (res.data?.records) {
      commentNotifications.value = res.data.records
    }
  } catch (error) {
    console.error('获取评论通知失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取点赞/收藏通知
const fetchLikeNotices = async () => {
  loading.value = true
  try {
    const res = await getLikeOrCollectionNotices(1, 20)
    if (res.data?.records) {
      likeNotifications.value = res.data.records
    }
  } catch (error) {
    console.error('获取点赞/收藏通知失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取关注通知
const fetchFollowNotices = async () => {
  loading.value = true
  try {
    const res = await getFollowerNotices(1, 20)
    if (res.data?.records) {
      followNotifications.value = res.data.records
    }
  } catch (error) {
    console.error('获取关注通知失败:', error)
  } finally {
    loading.value = false
  }
}

// 评论通知动作描述
const getCommentActionText = (item: CommentNotice): string => {
  if (item.replyContent) {
    return '回复了我的评论'
  }
  return '评论了你的笔记'
}

// 点赞/收藏动作描述
const getLikeActionText = (item: LikeOrCollectionNotice): string => {
  return item.type === 1 ? '赞了你的笔记' : '收藏了你的笔记'
}

// 关注动作描述
const getFollowActionText = (): string => {
  return '关注了你'
}

// 点击评论通知跳转到笔记详情
const handleCommentClick = (item: CommentNotice) => {
  router.push({
    path: '/note',
    query: { noteId: item.nid },
  })
}

// 点击点赞/收藏通知跳转到笔记详情
const handleLikeClick = (item: LikeOrCollectionNotice) => {
  router.push({
    path: '/note',
    query: { noteId: item.itemId },
  })
}

// 点击关注通知跳转到用户主页
const handleFollowClick = (item: FollowerNotice) => {
  router.push({
    path: '/user',
    query: { userId: item.uid },
  })
}

const handleCategoryChange = (id: string) => {
  activeCategory.value = id
}

// 监听分类变化，加载对应数据
watch(activeCategory, (newId) => {
  switch (newId) {
    case '1':
      if (commentNotifications.value.length === 0) fetchCommentNotices()
      break
    case '2':
      if (likeNotifications.value.length === 0) fetchLikeNotices()
      break
    case '3':
      if (followNotifications.value.length === 0) fetchFollowNotices()
      break
  }
})

// 初始化加载
onMounted(() => {
  fetchCommentNotices()
})
</script>

<template>
  <div class="flex flex-col w-full min-h-screen mx-auto max-w-[1000px] bg-white">
    <!-- 导航栏 -->
    <nav>
      <NavBar
        :categories="[
          { id: '1', title: '评论' },
          { id: '2', title: '赞和收藏' },
          { id: '3', title: '新增关注' },
        ]"
        :show-recommended="false"
        :active-id="activeCategory"
        @category-click="handleCategoryChange"
      ></NavBar>
    </nav>

    <!-- 通知列表 -->
    <main class="flex-1 px-4 py-4">
      <!-- 加载状态 -->
      <div v-if="loading" class="py-12 text-center text-gray-400">加载中...</div>

      <!-- 评论通知列表 -->
      <template v-else-if="activeCategory === '1'">
        <div v-for="item in commentNotifications" :key="item.id" class="notification-item" @click="handleCommentClick(item)">
          <div class="flex items-start py-3 space-x-3 border-b border-gray-100">
            <!-- 头像 -->
            <div class="flex-shrink-0">
              <div class="w-10 h-10 overflow-hidden bg-gray-200 rounded-full">
                <img :src="item.avatar" :alt="item.username" class="object-cover w-full h-full" />
              </div>
            </div>

            <!-- 内容区 -->
            <div class="flex-1 min-w-0">
              <!-- 用户名 -->
              <div class="text-sm font-semibold text-gray-900">
                {{ item.username }}
              </div>

              <!-- 时间戳 -->
              <div class="text-xs text-gray-400 mt-0.5">
                {{ formatRelativeTime(String(item.time)) }}
              </div>

              <!-- 动作描述 -->
              <div class="mt-1 text-sm text-gray-700">
                {{ getCommentActionText(item) }}
              </div>

              <!-- 笔记标题 -->
              <div class="mt-1 text-sm text-gray-500">
                {{ item.title }}
              </div>

              <!-- 评论内容 -->
              <div v-if="item.content" class="mt-1 text-sm text-gray-600">
                {{ item.content }}
              </div>
            </div>

            <!-- 笔记封面 -->
            <div v-if="item.noteCover" class="flex-shrink-0">
              <img :src="item.noteCover" :alt="item.title" class="w-12 h-12 object-cover rounded" />
            </div>
          </div>
        </div>
      </template>

      <!-- 点赞/收藏通知列表 -->
      <template v-else-if="activeCategory === '2'">
        <div v-for="item in likeNotifications" :key="item.itemId + item.type" class="notification-item" @click="handleLikeClick(item)">
          <div class="flex items-start py-3 space-x-3 border-b border-gray-100">
            <!-- 头像 -->
            <div class="flex-shrink-0">
              <div class="w-10 h-10 overflow-hidden bg-gray-200 rounded-full">
                <img :src="item.avatar" :alt="item.username" class="object-cover w-full h-full" />
              </div>
            </div>

            <!-- 内容区 -->
            <div class="flex-1 min-w-0">
              <!-- 用户名 -->
              <div class="text-sm font-semibold text-gray-900">
                {{ item.username }}
              </div>

              <!-- 时间戳 -->
              <div class="text-xs text-gray-400 mt-0.5">
                {{ item.time > 0 ? formatRelativeTime(String(item.time)) : '刚刚' }}
              </div>

              <!-- 动作描述 -->
              <div class="mt-1 text-sm text-gray-700">
                {{ getLikeActionText(item) }}
              </div>

              <!-- 笔记标题 -->
              <div class="mt-1 text-sm text-gray-500">
                {{ item.title }}
              </div>
            </div>

            <!-- 笔记封面 -->
            <div v-if="item.itemCover" class="flex-shrink-0">
              <img :src="item.itemCover" :alt="item.title" class="w-12 h-12 object-cover rounded" />
            </div>
          </div>
        </div>
      </template>

      <!-- 关注通知列表 -->
      <template v-else-if="activeCategory === '3'">
        <div v-for="item in followNotifications" :key="item.uid" class="notification-item" @click="handleFollowClick(item)">
          <div class="flex items-center py-3 space-x-3 border-b border-gray-100">
            <!-- 头像 -->
            <div class="flex-shrink-0">
              <div class="w-10 h-10 overflow-hidden bg-gray-200 rounded-full">
                <img :src="item.avatar" :alt="item.username" class="object-cover w-full h-full" />
              </div>
            </div>

            <!-- 内容区 -->
            <div class="flex-1 min-w-0">
              <!-- 用户名 -->
              <div class="text-sm font-semibold text-gray-900">
                {{ item.username }}
              </div>

              <!-- 时间戳 -->
              <div class="text-xs text-gray-400 mt-0.5">
                {{ item.time > 0 ? formatRelativeTime(String(item.time)) : '刚刚' }}
              </div>

              <!-- 动作描述 -->
              <div class="mt-1 text-sm text-gray-700">
                {{ getFollowActionText() }}
              </div>
            </div>

            <!-- 关注按钮 -->
            <div class="flex-shrink-0">
              <el-button v-if="!item.isFollow" type="primary" plain round size="small">回关</el-button>
              <el-button v-else plain round size="small">已关注</el-button>
            </div>
          </div>
        </div>
      </template>

      <!-- 列表结束标识 -->
      <div v-if="!loading && commentNotifications.length > 0 && activeCategory === '1'" class="py-6 text-sm text-center text-gray-300">
        - THE END -
      </div>
      <div v-else-if="!loading && likeNotifications.length > 0 && activeCategory === '2'" class="py-6 text-sm text-center text-gray-300">
        - THE END -
      </div>
      <div v-else-if="!loading && followNotifications.length > 0 && activeCategory === '3'" class="py-6 text-sm text-center text-gray-300">
        - THE END -
      </div>
      <div v-else-if="!loading && commentNotifications.length === 0 && activeCategory === '1'" class="py-12 text-sm text-center text-gray-400">
        暂无通知
      </div>
      <div v-else-if="!loading && likeNotifications.length === 0 && activeCategory === '2'" class="py-12 text-sm text-center text-gray-400">
        暂无通知
      </div>
      <div v-else-if="!loading && followNotifications.length === 0 && activeCategory === '3'" class="py-12 text-sm text-center text-gray-400">
        暂无通知
      </div>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.notification-item {
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: #fafafa;
    border-radius: 8px;
    margin: 0 -8px;
    padding: 0 8px;
  }
}
</style>
