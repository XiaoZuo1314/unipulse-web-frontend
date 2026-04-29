/**
 * 聊天相关类型定义
 */

// 发送消息参数
export interface SendMsgParams {
  sendUid: string
  acceptUid: string
  content: string
  msgType: number // 固定为 1
  chatType: number // 固定为 0
}

// 聊天记录
export interface ChatRecord {
  id: string
  creator: string | null
  createTime: string | null
  updater: string | null
  updateTime: string | null
  sendUid: string
  acceptUid: string
  content: string
  chatType: number
  msgType: number
  timestamp: number
}

// 聊天用户
export interface ChatUser {
  id: string
  uid: string
  username: string
  avatar: string
  content: string // 最后一条消息
  count: number // 未读数量
  msgType: number
  timestamp: number
}

// 分页响应
export interface ChatPageData {
  records: ChatRecord[]
  total: number
  size: number
  current: number
  orders: any[]
  optimizeCountSql: boolean
  searchCount: boolean
  countId: string | null
  maxLimit: number | null
  pages: number
}

// WebSocket 聊天消息 (msgType=1)
export interface WSChatMessage {
  sendUid: string
  acceptUid: string
  content: string
  msgType: number
  chatType: number | null
}
