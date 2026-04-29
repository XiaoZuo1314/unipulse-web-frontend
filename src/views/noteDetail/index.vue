<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import Plyr from 'plyr'
import 'plyr/dist/plyr.css'

defineOptions({ name: 'NoteDetail' })

import commentItem from '@/components/commentItem/commentItem.vue'
import { Close, ChatRound, Star } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { getNoteById, type NoteItem } from '@/api/note/note'
import {
  toggleLikeOrCollection,
  checkLikeOrCollection,
} from '@/api/likeOrCollection/likeOrCollection'
import { followById, isFollow as checkIsFollow } from '@/api/follower/follower'
import { useUserStore } from '@/stores/userStore'
import { getCommentList, saveComment } from '@/api/comment/comment'
import type { CommentItem } from '@/api/comment/type'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 笔记数据
const noteData = ref<NoteItem | null>(null)

// Plyr 播放器
const videoRef = ref<HTMLVideoElement | null>(null)
const player = ref<Plyr | null>(null)

// 判断是否为视频
const isVideo = computed(() => noteData.value?.noteType === '1')

// 评论相关
const commentList = ref<CommentItem[]>([])
const commentInput = ref('')
const isReplying = ref(false)
const replyComment = ref<CommentItem | null>(null)

// 获取评论列表
const fetchComments = async () => {
  try {
    console.log('=== 请求参数 ===')
    console.log('noteId.value:', noteId.value)
    console.log('route.params:', route.params)
    console.log('route.query:', route.query)
    console.log('=================')
    const res = await getCommentList({
      currentPage: 1,
      pageSize: 100,
      noteId: noteId.value,
    })
    console.log('=== 评论接口返回完整数据 ===')
    console.log('res:', res)
    console.log('res.data:', res?.data)
    console.log('res.data?.records:', res?.data?.records)
    console.log('records长度:', res?.data?.records?.length || 0)
    console.log('==========================')
    // 按时间倒序排列，最新评论在顶部
    const records = res.data?.records || []
    commentList.value = records.sort((a, b) => b.time - a.time)
  } catch (error) {
    console.error('获取评论失败:', error)
  }
}

// 发布评论
const handleSendComment = async () => {
  // 检查登录状态
  if (!userStore.userInfo?.id) {
    ElMessageBox.confirm('请先登录后再评论', '提示', {
      confirmButtonText: '去登录',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        router.push('/login')
      })
      .catch(() => {
        // 取消
      })
    return
  }

  if (!commentInput.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  if (!noteData.value) return

  try {
    await saveComment({
      nid: noteId.value,
      noteUid: noteData.value.uid,
      pid:
        isReplying.value && replyComment.value
          ? replyComment.value.level === 2
            ? replyComment.value.pid
            : replyComment.value.id
          : '0',
      replyId: isReplying.value && replyComment.value ? replyComment.value.id : undefined,
      replyUid: isReplying.value && replyComment.value ? replyComment.value.uid : undefined,
      level: isReplying.value ? 2 : 1,
      content: commentInput.value,
    })

    ElMessage.success('评论成功')
    commentInput.value = ''
    cancelReply()
    fetchComments()

    // 更新评论数
    if (noteData.value) {
      noteData.value.commentCount = (noteData.value.commentCount || 0) + 1
    }
  } catch (error) {
    console.error('评论失败:', error)
    ElMessage.error('评论失败，请重试')
  }
}

// 回复评论
const handleReply = (comment: CommentItem) => {
  isReplying.value = true
  replyComment.value = comment
  // 聚焦到输入框
  const inputEl = document.querySelector('.comment-input input') as HTMLInputElement
  inputEl?.focus()
}

// 取消回复
const cancelReply = () => {
  isReplying.value = false
  replyComment.value = null
}

// 存储已展开的一级评论ID
const expandedCommentIds = ref<Set<string>>(new Set())

// 判断是否已展开
const isExpanded = (commentId: string) => {
  return expandedCommentIds.value.has(commentId)
}

// 切换展开状态
const toggleExpand = (commentId: string) => {
  if (expandedCommentIds.value.has(commentId)) {
    expandedCommentIds.value.delete(commentId)
  } else {
    expandedCommentIds.value.add(commentId)
  }
  // 触发响应式更新
  expandedCommentIds.value = new Set(expandedCommentIds.value)
}

// 获取要显示的二级评论
const displayedChildren = (comment: CommentItem) => {
  if (!comment.children || comment.children.length === 0) return []
  if (isExpanded(comment.id) || comment.children.length === 1) {
    return comment.children
  }
  return [comment.children[0]] // 只显示第一条
}

// 检查评论用户是否是笔记作者
const isNoteAuthor = (comment: CommentItem) => {
  // 比较评论发布者的 UID 和笔记作者的 UID
  return comment.uid === noteData.value?.uid
}

// 获取笔记ID
const noteId = computed(() => (route.params.noteId as string) || (route.query.noteId as string))

// 图片列表（从 urls JSON 解析）
const imageList = computed(() => {
  if (!noteData.value?.urls) return []
  try {
    return JSON.parse(noteData.value.urls)
  } catch {
    // 如果解析失败，使用 noteCover 作为单图
    return noteData.value?.noteCover ? [noteData.value.noteCover] : []
  }
})

// 用户信息
const userInfo = computed(() => ({
  avatar: noteData.value?.avatar || '/src/assets/images/头像.jpg',
  username: noteData.value?.username || '匿名',
  uid: noteData.value?.uid || '',
}))

// 笔记内容
const noteContent = computed(() => ({
  title: noteData.value?.title || '',
  content: noteData.value?.content || '',
}))

// 发布时间（格式化）
const publishTime = computed(() => {
  if (!noteData.value?.time) return ''
  const timestamp = noteData.value.time
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60))
      return minutes === 0 ? '刚刚' : `${minutes}分钟前`
    }
    return `${hours}小时前`
  } else if (days === 1) {
    return '昨天'
  } else if (days < 7) {
    return `${days}天前`
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`
  }
})

// 点赞状态（API返回的是字符串 "true"/"false"，需要转换）
const isLiked = computed(() => noteData.value?.isLike === 'true')
const isCollected = computed(() => noteData.value?.isCollection === 'true')
const isFollowed = computed(() => noteData.value?.isFollow === 'true')

// 统计数字
const likeCount = computed(() => noteData.value?.likeCount || 0)
const commentCount = computed(() => noteData.value?.commentCount || 0)
const collectCount = computed(() => noteData.value?.collectionCount || 0)

// 点击点赞
const handleLikeClick = async () => {
  if (!noteData.value) return

  // 检查登录状态
  if (!userStore.accessToken) {
    ElMessageBox.confirm('请先登录后再点赞', '提示', {
      confirmButtonText: '去登录',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        router.push('/login')
      })
      .catch(() => {
        // 取消
      })
    return
  }

  try {
    await toggleLikeOrCollection({
      likeOrCollectionId: noteId.value,
      publishUid: noteData.value.uid,
      type: 1, // 点赞笔记
    })

    // 切换本地状态
    const newLikeStatus = noteData.value.isLike === 'true' ? 'false' : 'true'
    noteData.value.isLike = newLikeStatus
    noteData.value.likeCount += newLikeStatus === 'true' ? 1 : -1

    ElMessage.success(newLikeStatus === 'true' ? '点赞成功' : '取消点赞')
  } catch (error) {
    console.error('点赞操作失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 点击收藏
const handleCollectClick = async () => {
  if (!noteData.value) return

  // 检查登录状态
  if (!userStore.accessToken) {
    ElMessageBox.confirm('请先登录后再收藏', '提示', {
      confirmButtonText: '去登录',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        router.push('/login')
      })
      .catch(() => {
        // 取消
      })
    return
  }

  try {
    await toggleLikeOrCollection({
      likeOrCollectionId: noteId.value,
      publishUid: noteData.value.uid,
      type: 3, // 收藏笔记
    })

    // 切换本地状态
    const newCollectionStatus = noteData.value.isCollection === 'true' ? 'false' : 'true'
    noteData.value.isCollection = newCollectionStatus
    noteData.value.collectionCount += newCollectionStatus === 'true' ? 1 : -1

    ElMessage.success(newCollectionStatus === 'true' ? '收藏成功' : '取消收藏')
  } catch (error) {
    console.error('收藏操作失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 点击关注
const handleFollowClick = async () => {
  if (!noteData.value) return

  // 检查登录状态
  if (!userStore.accessToken) {
    ElMessageBox.confirm('请先登录后再关注', '提示', {
      confirmButtonText: '去登录',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        router.push('/login')
      })
      .catch(() => {
        // 取消
      })
    return
  }

  // 检查是否是自己
  const currentUserId = userStore.userInfo?.id
  if (currentUserId === noteData.value.uid) {
    ElMessage.warning('不能关注自己')
    return
  }

  try {
    await followById(noteData.value.uid)

    // 切换本地状态
    const newFollowStatus = noteData.value.isFollow === 'true' ? 'false' : 'true'
    noteData.value.isFollow = newFollowStatus

    ElMessage.success(newFollowStatus === 'true' ? '关注成功' : '取消关注')
  } catch (error) {
    console.error('关注操作失败:', error)
    ElMessage.error('操作失败，请重试')
  }
}

// 返回
const goBack = () => {
  router.replace('/home')
}

// 获取笔记详情
const fetchNoteDetail = async () => {
  if (!noteId.value) {
    ElMessage.error('笔记ID不存在')
    router.replace('/')
    return
  }

  NProgress.start()
  try {
    const data = await getNoteById(noteId.value)
    noteData.value = data

    // 查询点赞、收藏和关注状态（仅登录用户）
    if (userStore.accessToken) {
      try {
        const [isLiked, isCollected, isFollowed] = await Promise.all([
          checkLikeOrCollection({
            likeOrCollectionId: noteId.value,
            publishUid: data.uid,
            type: 1,
          }),
          checkLikeOrCollection({
            likeOrCollectionId: noteId.value,
            publishUid: data.uid,
            type: 3, // 收藏笔记
          }),
          checkIsFollow(data.uid),
        ])
        console.log('收藏状态查询结果:', { isLiked, isCollected, isFollowed })
        // 更新点赞、收藏和关注状态
        noteData.value.isLike = isLiked ? 'true' : 'false'
        noteData.value.isCollection = isCollected ? 'true' : 'false'
        noteData.value.isFollow = isFollowed ? 'true' : 'false'
        console.log('更新后的笔记数据:', noteData.value)
      } catch (err) {
        console.error('获取状态失败:', err)
        // 静默失败，不影响笔记内容展示
      }
    }
  } catch (error) {
    console.error('获取笔记详情失败:', error)
    ElMessage.error('获取笔记详情失败')
    router.replace('/')
  } finally {
    NProgress.done()
  }
}

// 初始化视频播放器
const initVideoPlayer = () => {
  nextTick(() => {
    if (isVideo.value && videoRef.value) {
      player.value = new Plyr(videoRef.value, {
        controls: [
          'play-large',
          'play',
          'progress',
          'current-time',
          'duration',
          'mute',
          'volume',
          'fullscreen',
        ],
      })
    }
  })
}

// 监听笔记数据变化，初始化视频播放器
watch(
  () => noteData.value,
  (newData) => {
    if (newData && newData.noteType === '1') {
      initVideoPlayer()
    }
  },
)

onMounted(() => {
  fetchNoteDetail()
  fetchComments()
})

onUnmounted(() => {
  player.value?.destroy()
})
</script>

<template>
  <div class="relative h-screen py-5 bg-gray-100 note-detail">
    <!-- 内容区域 -->
    <div
      v-if="noteData"
      class="w-[1200px] h-full bg-white mx-auto rounded-2xl drop-shadow-lg flex overflow-hidden"
    >
      <!-- 图片/视频 -->
      <div
        class="image-box w-[700px]"
        :class="isVideo ? 'bg-white flex items-center justify-center' : ''"
      >
        <!-- 视频播放 -->
        <template v-if="isVideo">
          <video ref="videoRef" class="max-w-full max-h-full">
            <source :src="imageList[0]" type="video/mp4" />
          </video>
        </template>
        <!-- 图片轮播 -->
        <template v-else>
          <el-carousel height="100%" :autoplay="false" indicator-position="inside">
            <el-carousel-item v-for="(img, index) in imageList" :key="index">
              <img :src="img" alt="" class="object-cover w-full h-full" />
            </el-carousel-item>
          </el-carousel>
        </template>
      </div>

      <!-- 主体内容 -->
      <div class="content w-[500px] relative">
        <!-- 头部信息 -->
        <div class="flex items-center justify-between w-full p-5 user-header">
          <!-- 用户信息 -->
          <div
            class="flex items-center gap-5 transition-opacity cursor-pointer user-box hover:opacity-80"
            @click="router.push({ path: '/user', query: { uid: noteData?.uid } })"
          >
            <div class="w-12 h-12 overflow-hidden rounded-full logo">
              <img :src="userInfo.avatar" alt="" class="object-cover w-full h-full" />
            </div>
            <div class="username">{{ userInfo.username }}</div>
          </div>
          <!-- 关注 & 私信 -->
          <div v-if="userStore.userInfo?.id !== noteData?.uid" class="flex items-center gap-2">
            <el-button v-if="!isFollowed" type="primary" plain round @click="handleFollowClick">
              关注
            </el-button>
            <el-button v-else plain round @click="handleFollowClick">已关注</el-button>
            <!-- 私信按钮 -->
            <router-link
              :to="`/message?uid=${noteData?.uid}&username=${encodeURIComponent(userInfo.username)}&avatar=${encodeURIComponent(userInfo.avatar)}`"
            >
              <el-button type="primary" round>
                <el-icon class="mr-1"><ChatRound /></el-icon>
                私信
              </el-button>
            </router-link>
          </div>
        </div>

        <!-- 标题内容区 -->
        <div class="px-5 user-content">
          <div class="my-2 text-lg font-bold title">
            <h3>{{ noteContent.title }}</h3>
          </div>
          <div class="content">
            <p>{{ noteContent.content }}</p>
          </div>
          <div class="mt-3 text-sm text-gray-500 date">{{ publishTime }}</div>
          <hr class="my-5" />
        </div>

        <!-- 评论区 -->
        <div class="h-[640px] px-5 comment-area">
          <div class="text-sm text-gray-500 comment-header">
            共 {{ commentList.length || commentCount }} 条评论
          </div>
          <!-- 评论列表 -->
          <div class="h-full mt-5 comment-list">
            <el-scrollbar class="no-scrollbar">
              <div class="py-10 text-center text-gray-400" v-if="commentList.length === 0">
                暂无评论，快来抢沙发吧~
              </div>
              <div v-else>
                <div v-for="comment in commentList" :key="comment.id" class="mb-4">
                  <!-- 一级评论 -->
                  <comment-item
                    :comment="comment"
                    :isFirstComment="true"
                    :isAuthor="isNoteAuthor(comment)"
                    @reply="handleReply"
                  />
                  <!-- 二级评论 -->
                  <div
                    v-if="comment.children && comment.children.length > 0"
                    class="mt-3 secondary-comment ml-14"
                  >
                    <comment-item
                      v-for="child in displayedChildren(comment)"
                      :key="child.id"
                      :comment="child"
                      :isFirstComment="false"
                      :isAuthor="isNoteAuthor(child)"
                      @reply="handleReply"
                    />
                    <!-- 展开/收起按钮 -->
                    <div
                      v-if="comment.children.length > 1"
                      class="mt-2 text-sm text-blue-500 cursor-pointer hover:text-blue-600 ml-[37px]"
                      @click="toggleExpand(comment.id)"
                    >
                      {{
                        isExpanded(comment.id)
                          ? `收起`
                          : `展开更多回复 (共${comment.children.length}条)`
                      }}
                    </div>
                  </div>
                </div>
              </div>
            </el-scrollbar>
          </div>
        </div>

        <!-- 底部评论 -->
        <div class="absolute bottom-0 right-0 w-full px-3 pt-5 bg-white footer">
          <!-- 回复提示 -->
          <div
            v-if="isReplying && replyComment"
            class="flex items-center justify-between px-3 pb-2 text-sm"
          >
            <span class="text-gray-500"
              >回复 <span class="text-blue-500">{{ replyComment.username }}</span></span
            >
            <el-button link @click="cancelReply">取消</el-button>
          </div>
          <!-- 评论框 -->
          <div
            class="search-container w-[476px] self-center bg-[var(--color-bg)] rounded-full h-10 leading-10 flex"
          >
            <el-input
              v-model="commentInput"
              class="self-center w-full comment-input"
              :placeholder="isReplying ? `回复 ${replyComment?.username}` : '发布评论吧'"
              @keyup.enter="handleSendComment"
            />
          </div>
          <!-- 功能模块 -->
          <div class="flex items-center justify-between comment-box">
            <!-- 三连 -->
            <div class="flex gap-3 section">
              <!-- 点赞 -->
              <div class="flex items-center gap-1 py-3 like" @click="handleLikeClick">
                <!-- 未点赞：空心爱心 -->
                <svg
                  v-if="!isLiked"
                  class="icon"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                >
                  <path
                    d="M332.8 185.6C300.8 185.6 268.8 192 243.2 204.8 108.8 275.2 89.6 441.6 185.6 537.6l281.6 281.6C480 832 499.2 838.4 512 838.4s32-6.4 38.4-19.2l281.6-281.6c96-96 76.8-262.4-57.6-332.8-25.6-12.8-57.6-19.2-89.6-19.2-57.6 0-115.2 25.6-153.6 64L512 275.2 486.4 249.6C448 211.2 390.4 185.6 332.8 185.6z"
                    fill="none"
                    stroke="#2c2c2c"
                    stroke-width="40"
                  />
                </svg>
                <!-- 已点赞：实心红色爱心 -->
                <svg
                  v-else
                  class="icon"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                >
                  <path
                    d="M780.8 204.8c-83.2-44.8-179.2-19.2-243.2 44.8L512 275.2 486.4 249.6c-64-64-166.4-83.2-243.2-44.8C108.8 275.2 89.6 441.6 185.6 537.6l32 32 153.6 153.6 102.4 102.4c25.6 25.6 57.6 25.6 83.2 0l102.4-102.4 153.6-153.6 32-32C934.4 441.6 915.2 275.2 780.8 204.8z"
                    fill="#FF2442"
                  />
                </svg>
                <span class="text-sm">{{ likeCount }}</span>
              </div>
              <!-- 评论 -->
              <div class="flex items-center gap-1 comment">
                <el-icon size="24px">
                  <ChatRound />
                </el-icon>
                <span class="text-sm">{{ commentList.length || commentCount }}</span>
              </div>
              <!-- 收藏 -->
              <div class="flex items-center gap-1 favorite" @click="handleCollectClick">
                <el-icon size="24px" :color="isCollected ? '#FFC107' : '#2c2c2c'">
                  <Star />
                </el-icon>
                <span class="text-sm">{{ collectCount }}</span>
              </div>
            </div>
            <!-- 发送 -->
            <div class="comment-behavior">
              <el-button
                type="primary"
                plain
                round
                :disabled="!commentInput.trim()"
                @click="handleSendComment"
              >
                发送
              </el-button>
              <el-button v-if="isReplying" type="primary" plain round @click="cancelReply">
                取消
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 关闭按钮 -->
    <div class="absolute top-5 left-10" @click="goBack">
      <el-button :icon="Close" circle size="large" color="rgba(255, 255, 255, 0.5)" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.image-box {
  :deep(.el-carousel),
  :deep(.el-carousel__container) {
    height: 100%;
  }
}

.follow {
  :deep(.el-button) {
    padding: 0 24px;
    font-size: 16px;
  }
}

.footer {
  @include clear-border;
  border-top: 1px solid $clolor-border;
}

.no-scrollbar {
  :deep(.el-scrollbar__bar) {
    display: none;
  }
}
</style>
