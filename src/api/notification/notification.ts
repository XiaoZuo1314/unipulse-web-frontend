import request from '@/utils/request'
import type { ResultData } from '@/utils/request'

// 实时消息计数响应类型
export interface CountMessageData {
  uid: string
  likeOrCollectionCount: number // 点赞+收藏合并计数
  commentCount: number
  followCount: number
}

// 获取实时消息计数（支持 WebSocket）
export const getCountMessage = (): Promise<ResultData<CountMessageData>> => {
  return request.get('/web/im/chat/getCountMessage')
}

// ============ 以下接口已废弃，使用 getCountMessage 替代 ============

// 点赞/收藏通知响应类型
export interface LikeOrCollectionNotice {
  itemId: string // 笔记ID
  itemCover: string // 笔记封面
  uid: string // 用户ID
  username: string
  avatar: string
  content: string | null
  title: string // 笔记标题
  time: number // 时间戳
  type: number // 1:点赞, 3:收藏
  isRead: number // 0-未读, 1-已读
}

// 评论通知响应类型
export interface CommentNotice {
  id: string
  pid: string
  nid: string
  title: string // 笔记标题
  noteCover: string // 笔记封面
  uid: string // 评论用户ID
  username: string // 评论用户名
  avatar: string // 评论用户头像
  noteUid: string // 笔记作者ID
  pushUsername: string | null
  replyId: string // 回复的评论ID
  replyUid: string
  replyUsername: string | null
  replyAvatar: string | null
  content: string // 评论内容
  replyContent: string | null // 回复的内容
  level: number
  time: number // 时间戳（毫秒）
  createTime: number
  likeCount: number
  isLike: boolean | null
  isRead: number // 0-未读, 1-已读
  twoCommentCount: number
  children: any
}

// 关注通知响应类型
export interface FollowerNotice {
  uid: string // 用户ID
  username: string
  avatar: string
  hsId: string | null
  fanCount: number | null
  isFollow: boolean
  time: number // 时间戳
  isRead: number // 0-未读, 1-已读
}

// 分页响应类型
export interface PageData<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

// 获取点赞/收藏通知列表（用于通知详情页）
export const getLikeOrCollectionNotices = (
  page: number,
  size: number,
): Promise<ResultData<PageData<LikeOrCollectionNotice>>> => {
  return request.get(`/web/likeOrCollection/getNoticeLikeOrCollection/${page}/${size}`)
}

// 获取评论通知列表（用于通知详情页）
export const getCommentNotices = (
  page: number,
  size: number,
): Promise<ResultData<PageData<CommentNotice>>> => {
  return request.get(`/web/comment/getNoticeComment/${page}/${size}`)
}

// 获取关注通知列表（用于通知详情页）
export const getFollowerNotices = (
  page: number,
  size: number,
): Promise<ResultData<PageData<FollowerNotice>>> => {
  return request.get(`/web/follower/getNoticeFollower/${page}/${size}`)
}

// 清除通知计数
export const clearMessageCount = (sendUid: string, type: string): Promise<ResultData<void>> => {
  return request.get(`/web/im/chat/clearMessageCount?sendUid=${sendUid}&type=${type}`)
}

// ============ 以下已读接口已废弃，改用 clearMessageCount ============
// 标记点赞/收藏通知为已读
// export const readNoticeLikeOrCollection = (userId: string): Promise<ResultData<void>> => {
//   return request.get('/web/likeOrCollection/readNoticeLikeOrCollection', {
//     params: { userId },
//   })
// }

// 标记评论通知为已读
// export const readNoticeComment = (userId: string): Promise<ResultData<void>> => {
//   return request.get('/web/comment/readNoticeComment', {
//     params: { userId },
//   })
// }

// 标记关注通知为已读
// export const readNoticeFollower = (userId: string): Promise<ResultData<void>> => {
//   return request.get('/web/follower/readNoticeFollower', {
//     params: { userId },
//   })
// }

// 格式化时间为相对时间
export const formatRelativeTime = (timeStr: string): string => {
  if (!timeStr) return ''

  let time: number

  // 如果是纯数字字符串，视为时间戳（毫秒）
  if (/^\d+$/.test(timeStr)) {
    time = parseInt(timeStr, 10)
    // 如果是秒级时间戳，转换为毫秒
    if (time < 1000000000000) {
      time *= 1000
    }
  } else {
    // 否则按日期字符串解析
    time = new Date(timeStr).getTime()
  }

  // 如果解析失败，返回空字符串
  if (isNaN(time)) return ''

  const now = Date.now()
  const diff = now - time

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const month = 30 * day
  const year = 365 * day

  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < month) {
    return `${Math.floor(diff / day)}天前`
  } else if (diff < year) {
    return `${Math.floor(diff / month)}个月前`
  } else {
    return `${Math.floor(diff / year)}年前`
  }
}
