<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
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

    <div class="fs-book-card-image" :style="{ backgroundImage: `url(${props.detail.url})` }"></div>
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
        <div class="like">100</div>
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
          border: 1px solid rgba(0, 0, 0, 0.08);
          background-color: v-bind('props.detail.bgColor');
        }

        .name {
          width: 80%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: rgba(51, 51, 51, 0.8);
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
