<script setup lang="ts">
import { ref, computed } from 'vue'
import type { CommentItem } from '@/api/comment/type'
import { ChatRound } from '@element-plus/icons-vue'

const props = defineProps<{
  comment: CommentItem
  isFirstComment?: boolean
  isAuthor?: boolean // 是否是笔记作者
}>()

const emit = defineEmits<{
  reply: [comment: CommentItem]
}>()

const isLiked = ref(props.comment.isLike || false)

// 格式化时间
const formatTime = (timestamp: number) => {
  if (!timestamp) return ''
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
}

const handleLikeClick = () => {
  isLiked.value = !isLiked.value
}

const handleReplyClick = () => {
  emit('reply', props.comment)
}
</script>

<template>
  <div class="flex items-start gap-3 mb-3 comment-item">
    <!-- 头像 -->
    <div class="w-12 h-12 overflow-hidden rounded-full logo shrink-0" v-if="props.isFirstComment">
      <img :src="comment.avatar || '/src/assets/images/头像.jpg'" alt="" class="w-full h-full" />
    </div>
    <!-- 二级评论头像 -->
    <div class="w-6 h-6 overflow-hidden rounded-full logo shrink-0" v-else>
      <img :src="comment.avatar || '/src/assets/images/头像.jpg'" alt="" class="w-full h-full" />
    </div>

    <div class="flex-1 user-info">
      <!-- 二级评论显示被回复人 -->
      <div v-if="!props.isFirstComment && comment.replyUsername" class="mb-1 text-xs text-gray-400">
        回复 <span class="text-blue-500">{{ comment.replyUsername }}</span>
      </div>

      <div class="flex items-center gap-2">
        <div class="text-sm text-gray-400 username">
          {{ comment.username || '匿名' }}
          <span v-if="isAuthor" class="author rounded-full px-1.5 py-0.5 text-[10px] bg-blue-50"
            >作者</span
          >
        </div>
      </div>

      <div class="comment text-sm text-[#333333] mt-1">{{ comment.content }}</div>

      <div class="mt-3 text-xs text-gray-500 comment-date">{{ formatTime(comment.time) }}</div>

      <div class="flex items-center gap-3 mt-2 section">
        <div class="flex items-center gap-1 cursor-pointer like" @click="handleLikeClick">
          <svg
            t="1762499939102"
            class="icon"
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="4574"
            width="20"
            height="20"
            v-if="!isLiked"
          >
            <path
              d="M332.8 249.6c38.4 0 83.2 19.2 108.8 44.8L467.2 320 512 364.8 556.8 320l25.6-25.6c32-32 70.4-44.8 108.8-44.8 19.2 0 38.4 6.4 57.6 12.8 44.8 25.6 70.4 57.6 76.8 108.8 6.4 44.8-6.4 89.6-38.4 121.6L512 774.4 236.8 492.8C204.8 460.8 185.6 416 192 371.2c6.4-44.8 38.4-83.2 76.8-108.8C288 256 313.6 249.6 332.8 249.6L332.8 249.6M332.8 185.6C300.8 185.6 268.8 192 243.2 204.8 108.8 275.2 89.6 441.6 185.6 537.6l281.6 281.6C480 832 499.2 838.4 512 838.4s32-6.4 38.4-19.2l281.6-281.6c96-96 76.8-262.4-57.6-332.8-25.6-12.8-57.6-19.2-89.6-19.2-57.6 0-115.2 25.6-153.6 64L512 275.2 486.4 249.6C448 211.2 390.4 185.6 332.8 185.6L332.8 185.6z"
              fill="#2c2c2c"
              p-id="4575"
            ></path>
          </svg>
          <!-- 已点赞 -->
          <svg
            t="1762501400510"
            class="icon"
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="5257"
            width="20"
            height="20"
            v-else
          >
            <path
              d="M780.8 204.8c-83.2-44.8-179.2-19.2-243.2 44.8L512 275.2 486.4 249.6c-64-64-166.4-83.2-243.2-44.8C108.8 275.2 89.6 441.6 185.6 537.6l32 32 153.6 153.6 102.4 102.4c25.6 25.6 57.6 25.6 83.2 0l102.4-102.4 153.6-153.6 32-32C934.4 441.6 915.2 275.2 780.8 204.8z"
              fill="#FF2442"
              p-id="5258"
            ></path>
          </svg>
          <span class="text-xs text-gray-500">{{ comment.likeCount || 0 }}</span>
        </div>
        <div class="flex items-center gap-1 cursor-pointer comment" @click="handleReplyClick">
          <el-icon>
            <ChatRound />
          </el-icon>
          <span class="text-xs text-gray-500">回复</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.icon {
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.1);
  }
}

.author {
  color: #409eff;
  background-color: #ecf5ff;
}
</style>
