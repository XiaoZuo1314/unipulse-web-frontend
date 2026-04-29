/**
 * 通知状态管理
 * 用于管理实时消息通知的状态
 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { CountMessage, WSMessage } from '@/utils/websocket'
import * as notificationApi from '@/api/notification/notification'

export interface NotificationItem {
  id: string
  type: 'like' | 'collection' | 'comment' | 'follow' | 'chat'
  user: string
  userAvatar?: string
  targetTitle?: string
  targetId?: string
  content: string
  time: string
  isRead: boolean
}

export const useNotificationStore = defineStore(
  'notification',
  () => {
    // 通知列表（保留用于扩展）
    const notifications = ref<NotificationItem[]>([])

    // ========== 实时计数（来自 WebSocket） ==========
    const likeOrCollectionCount = ref(0)
    const commentCount = ref(0)
    const followCount = ref(0)

    // 加载状态
    const loading = ref(false)

    // 计算总数
    const totalUnread = computed(() => {
      return likeOrCollectionCount.value + commentCount.value + followCount.value
    })

    // 获取实时消息计数
    const fetchCountMessage = async () => {
      try {
        loading.value = true
        const res = await notificationApi.getCountMessage()
        if (res.data) {
          likeOrCollectionCount.value = res.data.likeOrCollectionCount
          commentCount.value = res.data.commentCount
          followCount.value = res.data.followCount
          console.log('[NotificationStore] 获取计数成功:', res.data)
        }
      } catch (error) {
        console.error('[NotificationStore] 获取计数失败:', error)
      } finally {
        loading.value = false
      }
    }

    // 更新计数（来自 WebSocket 推送）
    const updateCounts = (counts: CountMessage) => {
      if (counts) {
        likeOrCollectionCount.value = counts.likeOrCollectionCount
        commentCount.value = counts.commentCount
        followCount.value = counts.followCount
        console.log('[NotificationStore] WebSocket 更新计数:', counts)
      }
    }

    // 添加新通知（保留用于扩展）
    const addNotification = (notification: NotificationItem) => {
      notifications.value.unshift(notification)
    }

    // 处理 WebSocket 消息
    const handleWSMessage = (message: WSMessage) => {
      if (message.msgType === 0 && message.content) {
        updateCounts(message.content as CountMessage)
      }
    }

    // 标记全部已读
    const markAllRead = async (userId?: string) => {
      // 重置本地计数
      likeOrCollectionCount.value = 0
      commentCount.value = 0
      followCount.value = 0
      notifications.value.forEach((n) => (n.isRead = true))

      // 如果有 userId，调用清除计数接口
      if (userId) {
        try {
          await Promise.all([
            notificationApi.clearMessageCount(userId, '0'), // 点赞/收藏
            notificationApi.clearMessageCount(userId, '1'), // 评论
            notificationApi.clearMessageCount(userId, '2'), // 关注
          ])
          console.log('[NotificationStore] 全部已读成功')
        } catch (error) {
          console.error('[NotificationStore] 全部已读失败:', error)
        }
      }
    }

    // 根据类型获取计数
    const getCountByType = (type: string): number => {
      switch (type) {
        case '点赞/收藏':
          return likeOrCollectionCount.value
        case '评论':
          return commentCount.value
        case '关注':
          return followCount.value
        default:
          return 0
      }
    }

    // 清空通知
    const clearNotifications = () => {
      notifications.value = []
    }

    // 重置状态
    const reset = () => {
      likeOrCollectionCount.value = 0
      commentCount.value = 0
      followCount.value = 0
      notifications.value = []
    }

    // 格式化时间
    const formatTime = (timeStr: string): string => {
      return notificationApi.formatRelativeTime(timeStr)
    }

    return {
      // 状态
      likeOrCollectionCount,
      commentCount,
      followCount,
      notifications,
      totalUnread,
      loading,

      // 方法
      fetchCountMessage,
      updateCounts,
      addNotification,
      handleWSMessage,
      markAllRead,
      getCountByType,
      clearNotifications,
      reset,
      formatTime,
    }
  },
  {
    persist: {
      key: 'notification-store',
      storage: localStorage,
      pick: ['notifications'],
    },
  },
)
