/**
 * AI Chat API
 * 智谱 AI API 接口调用
 */
import type { ApiResponse } from '../HttpRespones'

// 本地响应类型，包含额外的 message 字段
type ResultData<T = any> = ApiResponse<T> & { message: string }
import type { AISession, AIMessage, SendAIMessageParams, SendAIMessageResponse } from './type'

// 智谱 AI API 配置
const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
const API_TOKEN = 'Bearer 6ea7bf4433204e9a8289ad676dd6b314.lWSDMf7qL9BgINC5'

// 模拟会话存储（用于删除会话等操作）
let mockSessions: AISession[] = []

/**
 * 发送消息到智谱 AI（流式响应）
 * @param messages 消息历史
 * @param onChunk 流式回调，每次收到新内容时调用
 * @returns 完整的 AI 回复内容
 */
export const sendAIMessageStream = async (
  messages: Array<{ role: string; content: string }>,
  onChunk: (content: string) => void,
): Promise<string> => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: API_TOKEN,
    },
    body: JSON.stringify({
      model: 'glm-4.5-air',
      messages,
      stream: true,
      temperature: 1,
      thinking: { type: 'disabled' },
    }),
  })

  if (!response.ok) {
    throw new Error(`API 请求失败: ${response.status}`)
  }

  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error('无法获取响应流')
  }

  const decoder = new TextDecoder()
  let fullContent = ''
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue

      const data = line.slice(6)
      if (data === '[DONE]') continue

      try {
        const json = JSON.parse(data)
        let content = json.choices?.[0]?.delta?.content || ''
        if (content) {
          // 过滤 Markdown 格式符号
          content = content
            .replace(/\*\*/g, '') // 移除 ** 加粗符号
            .replace(/^-\s/gm, '• ') // 将 - 列表符号替换为 •
          fullContent += content
          onChunk(content)
        }
      } catch {
        // 忽略解析错误
      }
    }
  }

  return fullContent
}

/**
 * 发送消息到 AI（兼容旧接口）
 */
export const sendAIMessage = async (
  params: SendAIMessageParams,
): Promise<ResultData<SendAIMessageResponse>> => {
  const sessionId = params.sessionId || `local-${Date.now()}`

  // 调用流式 API（不使用流式回调）
  const content = await sendAIMessageStream([{ role: 'user', content: params.content }], () => {})

  const aiMessage: AIMessage = {
    id: `msg-${Date.now()}-ai`,
    sessionId,
    role: 'assistant',
    content,
    timestamp: Date.now(),
  }

  return {
    code: 200,
    msg: 'success',
    message: 'success',
    data: {
      sessionId,
      message: aiMessage,
    },
  }
}

/**
 * 获取所有会话列表（空实现，会话由前端管理）
 */
export const getAISessions = async (): Promise<ResultData<AISession[]>> => {
  return {
    code: 200,
    msg: 'success',
    message: 'success',
    data: mockSessions,
  }
}

/**
 * 获取指定会话的消息列表（空实现，消息由前端管理）
 */
export const getAIMessages = async (sessionId: string): Promise<ResultData<AIMessage[]>> => {
  return {
    code: 200,
    msg: 'success',
    message: 'success',
    data: [],
  }
}

/**
 * 删除会话（空实现，由前端管理）
 */
export const deleteAISession = async (sessionId: string): Promise<ResultData<boolean>> => {
  mockSessions = mockSessions.filter((s) => s.id !== sessionId)
  return {
    code: 200,
    msg: 'success',
    message: 'success',
    data: true,
  }
}
