<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { VideoPlay } from '@element-plus/icons-vue'
import type { ICardDetail } from '@/api/FsWaterfall/type'

defineOptions({ name: 'FsBookCard' })

const props = defineProps<{
  detail: ICardDetail
}>()

// 定义点击事件
const emit = defineEmits<{
  click: []
}>()

// 审核状态对话框
const showAuditDialog = ref(false)

// 静态审核驳回原因（示例数据）
const auditRejectReason = ref('您的笔记内容涉及违规信息，请修改后重新提交。具体违规内容：包含不实信息。')

// 图片加载状态
const imageLoaded = ref(false)

// 视频相关
const videoRef = ref<HTMLVideoElement | null>(null)
const isHovering = ref(false)

// 处理视频悬停播放
const handleMouseEnter = () => {
  if (videoRef.value && props.detail.noteType === '1') {
    videoRef.value.play()
    isHovering.value = true
  }
}

const handleMouseLeave = () => {
  if (videoRef.value) {
    videoRef.value.pause()
    videoRef.value.currentTime = 0
    isHovering.value = false
  }
}

// 预加载图片
const preloadImage = () => {
  if (!props.detail.url) return

  const img = new Image()
  img.src = props.detail.url

  if (img.complete) {
    // 图片已缓存
    imageLoaded.value = true
  } else {
    img.onload = () => {
      imageLoaded.value = true
    }
    img.onerror = () => {
      // 加载失败也显示（避免一直模糊）
      imageLoaded.value = true
    }
  }
}

// 监听 URL 变化重新加载
watch(
  () => props.detail.url,
  () => {
    imageLoaded.value = false
    preloadImage()
  },
)

// 点击审核标签
const handleAuditClick = () => {
  if (props.detail.auditStatus === '2') {
    // 已驳回，显示原因
    showAuditDialog.value = true
  } else if (props.detail.auditStatus === '0') {
    // 审核中
    ElMessage.info('笔记正在审核中，请耐心等待')
  }
}

onMounted(() => {
  preloadImage()
})
</script>

<template>
  <div class="fs-book-card-container" @click="emit('click')">
    <!-- 审核状态标签 -->
    <div
      v-if="detail.auditStatus && detail.auditStatus !== '1'"
      class="audit-tag"
      :class="{
        'audit-pending': detail.auditStatus === '0',
        'audit-rejected': detail.auditStatus === '2',
      }"
      @click.stop="handleAuditClick"
    >
      {{ detail.auditStatus === '0' ? '审核中' : '审核不通过' }}
    </div>

    <!-- 视频卡片 -->
    <div
      v-if="detail.noteType === '1'"
      class="fs-book-card-video"
      :class="{ 'image-loaded': imageLoaded }"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <video
        ref="videoRef"
        :src="detail.videoUrl"
        :poster="detail.url"
        muted
        preload="metadata"
        playsinline
        class="video-element"
      ></video>
      <!-- 播放图标 -->
      <div v-if="!isHovering" class="play-indicator">
        <el-icon :size="32"><VideoPlay /></el-icon>
      </div>
    </div>
    <!-- 图片卡片 -->
    <div
      v-else
      class="fs-book-card-image"
      :class="{ 'image-loaded': imageLoaded }"
      :style="{ backgroundImage: `url(${props.detail.url})` }"
    ></div>
    <div class="fs-book-card-footer">
      <div class="title">{{ props.detail.title }}</div>
      <div class="author">
        <div class="author-info">
          <img
            :src="props.detail.avatar || '/src/assets/images/头像.jpg'"
            class="avatar"
          />
          <span class="name">{{ props.detail.author }}</span>
        </div>
        <div class="like">
          <el-icon><Star /></el-icon>
          <span>{{ props.detail.likeCount || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- 审核驳回原因对话框 -->
    <el-dialog
      v-model="showAuditDialog"
      title="审核未通过"
      width="400px"
      :close-on-click-modal="true"
    >
      <div class="audit-reason-content">
        <p class="reason-label">驳回原因：</p>
        <p class="reason-text">{{ auditRejectReason }}</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="showAuditDialog = false">我知道了</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.fs-book-card {
  &-container {
    position: relative;
    width: 100%;
    height: 100%;
    cursor: pointer;
  }

  &-image {
    width: 100%;
    height: v-bind("props.detail.imageHeight + 'px'");
    border-radius: 20px;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;

    // 初始模糊状态
    filter: blur(20px);
    opacity: 0.6;
    transition: filter 1s ease, opacity 0.5s ease;

    // 加载完成后清晰
    &.image-loaded {
      filter: blur(0);
      opacity: 1;
    }
  }

  &-video {
    position: relative;
    width: 100%;
    height: v-bind("props.detail.imageHeight + 'px'");
    border-radius: 20px;
    overflow: hidden;
    background-color: #000;

    .video-element {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 20px;
    }

    .play-indicator {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 48px;
      height: 48px;
      background: rgba(0, 0, 0, 0.5);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      pointer-events: none;
      transition: opacity 0.2s;
    }

    // 初始模糊状态
    filter: blur(20px);
    opacity: 0.6;
    transition: filter 1s ease, opacity 0.5s ease;

    // 加载完成后清晰
    &.image-loaded {
      filter: blur(0);
      opacity: 1;
    }
  }

  &-footer {
    padding: 12px;
    font-size: 14px;

    .title {
      margin-bottom: 8px;
      word-break: break-all;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      color: rgba(51, 51, 51, 0.8);
    }

    .author {
      font-size: 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 5px;

      .author-info {
        flex: 1;
        display: flex;
        align-items: center;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        .avatar {
          margin-right: 6px;
          width: 20px;
          height: 20px;
          border-radius: 20px;
        }

        .name {
          width: 80%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: rgba(51, 51, 51, 0.8);
        }
      }

      .like {
        display: flex;
        align-items: center;
        gap: 2px;
        color: rgba(51, 51, 51, 0.6);
        font-size: 12px;

        .el-icon {
          font-size: 14px;
        }
      }
    }
  }
}

// 审核状态标签
.audit-tag {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  z-index: 10;
  transition: all 0.2s;

  &:hover {
    transform: scale(1.05);
  }

  &.audit-pending {
    background: rgba(255, 146, 61, 0.9);
    color: #fff;
  }

  &.audit-rejected {
    background: rgba(245, 108, 108, 0.9);
    color: #fff;
  }
}

// 审核驳回原因
.audit-reason-content {
  padding: 10px 0;

  .reason-label {
    font-weight: 600;
    color: #333;
    margin-bottom: 10px;
  }

  .reason-text {
    color: #666;
    line-height: 1.6;
    background: #f5f5f5;
    padding: 12px;
    border-radius: 8px;
  }
}
</style>
