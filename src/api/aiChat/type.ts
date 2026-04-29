/**
 * AI Chat Type Definitions
 */

export interface AISession {
  id: string
  title: string
  createdAt: number
  updatedAt: number
}

export interface AIMessage {
  id: string
  sessionId: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface SendAIMessageParams {
  sessionId?: string
  content: string
}

export interface SendAIMessageResponse {
  sessionId: string
  message: AIMessage
}

// 预设建议提示 - 简洁风格
export const SUGGESTED_PROMPTS = [
  { text: '帮我写一篇学习笔记' },
  { text: '帮我润色这段文字' },
  { text: '给我一些面试建议' },
  { text: '推荐一些学习方法' },
] as const
