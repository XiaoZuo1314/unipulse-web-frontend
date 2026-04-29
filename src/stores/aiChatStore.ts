/**
 * AI Chat Store
 * 管理AI聊天的状态、会话和消息
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AISession, AIMessage } from '@/api/aiChat/type'
import * as aiChatApi from '@/api/aiChat/aiChat'

export const useAiChatStore = defineStore(
  'aiChat',
  () => {
    // State
    const sessions = ref<AISession[]>([])
    const currentSessionId = ref<string>('')
    const messages = ref<AIMessage[]>([])
    const isLoading = ref(false)
    // 存储所有会话的消息映射（用于本地持久化）
    const allSessionMessages = ref<Record<string, AIMessage[]>>({})

    // Getters
    const currentSession = computed(() => {
      return sessions.value.find((s) => s.id === currentSessionId.value) || null
    })

    const hasSessions = computed(() => sessions.value.length > 0)

    const sortedSessions = computed(() => {
      return [...sessions.value].sort((a, b) => b.updatedAt - a.updatedAt)
    })

    // Actions

    /**
     * 获取所有会话列表
     */
    const fetchSessions = async () => {
      try {
        const res = await aiChatApi.getAISessions()
        if (res.code === 200) {
          sessions.value = res.data || []
        }
      } catch (error) {
        console.error('获取会话列表失败:', error)
      }
    }

    /**
     * 选择会话并加载消息
     */
    const selectSession = (sessionId: string) => {
      currentSessionId.value = sessionId
      // 从本地存储加载消息
      messages.value = allSessionMessages.value[sessionId] || []
    }

    /**
     * 获取指定会话的消息
     */
    const fetchMessages = async (sessionId: string) => {
      try {
        const res = await aiChatApi.getAIMessages(sessionId)
        if (res.code === 200) {
          messages.value = res.data || []
        }
      } catch (error) {
        console.error('获取消息失败:', error)
        messages.value = []
      }
    }

    /**
     * 创建新对话
     */
    const createNewSession = () => {
      // 保存当前会话消息到本地存储
      if (currentSessionId.value && messages.value.length > 0) {
        allSessionMessages.value[currentSessionId.value] = [...messages.value]
      }
      currentSessionId.value = ''
      messages.value = []
    }

    /**
     * 发送消息（流式响应）
     */
    const sendMessage = async (content: string): Promise<boolean> => {
      if (!content.trim() || isLoading.value) return false

      isLoading.value = true
      const isNewSession = !currentSessionId.value

      // 本地生成 sessionId（如果是新会话）
      const sessionId =
        currentSessionId.value || `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

      if (isNewSession) {
        currentSessionId.value = sessionId
      }

      // 创建用户消息
      const userMessage: AIMessage = {
        id: `msg-${Date.now()}-user`,
        sessionId,
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
      }

      // 添加用户消息
      messages.value.push(userMessage)

      // 创建 AI 消息占位（流式更新）
      const aiMessage: AIMessage = {
        id: `msg-${Date.now()}-ai`,
        sessionId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      }
      messages.value.push(aiMessage)

      try {
        // 构建消息历史（只取最近 10 条有效消息）
        const history = messages.value
          .filter((m) => m.content || m.id === aiMessage.id) // 包含空的 AI 消息占位
          .slice(-11) // 最多 10 条历史 + 1 条当前 AI 消息
          .filter((m) => m.id !== aiMessage.id) // 排除 AI 消息占位
          .map((m) => ({ role: m.role, content: m.content }))

        // 调用流式 API，实时更新 AI 消息
        const fullContent = await aiChatApi.sendAIMessageStream(history, (chunk) => {
          // 找到 AI 消息并追加内容
          const msg = messages.value.find((m) => m.id === aiMessage.id)
          if (msg) {
            msg.content += chunk
          }
        })

        // 更新 AI 消息的最终内容
        aiMessage.content = fullContent

        // 保存消息到本地存储
        allSessionMessages.value[sessionId] = [...messages.value]

        // 如果是新会话，创建本地会话记录
        if (isNewSession) {
          const title = content.trim().slice(0, 20) + (content.trim().length > 20 ? '...' : '')
          const newSession: AISession = {
            id: sessionId,
            title,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }
          sessions.value.unshift(newSession)
        } else {
          // 更新现有会话的 updatedAt
          const session = sessions.value.find((s) => s.id === sessionId)
          if (session) {
            session.updatedAt = Date.now()
          }
        }

        return true
      } catch (error) {
        console.error('发送消息失败:', error)
        // 移除用户消息和 AI 消息占位
        messages.value = messages.value.filter((m) => m.id !== userMessage.id && m.id !== aiMessage.id)
        if (isNewSession) {
          currentSessionId.value = ''
        }
        return false
      } finally {
        isLoading.value = false
      }
    }

    /**
     * 删除会话
     */
    const deleteSession = async (sessionId: string): Promise<boolean> => {
      try {
        const res = await aiChatApi.deleteAISession(sessionId)
        if (res.code === 200) {
          sessions.value = sessions.value.filter((s) => s.id !== sessionId)

          // 删除本地存储的消息
          delete allSessionMessages.value[sessionId]

          // 如果删除的是当前会话，清空消息
          if (currentSessionId.value === sessionId) {
            currentSessionId.value = ''
            messages.value = []
          }
          return true
        }
        return false
      } catch (error) {
        console.error('删除会话失败:', error)
        return false
      }
    }

    /**
     * 清空当前会话消息
     */
    const clearCurrentMessages = () => {
      messages.value = []
    }

    return {
      // State
      sessions,
      currentSessionId,
      messages,
      isLoading,
      allSessionMessages,

      // Getters
      currentSession,
      hasSessions,
      sortedSessions,

      // Actions
      fetchSessions,
      selectSession,
      fetchMessages,
      createNewSession,
      sendMessage,
      deleteSession,
      clearCurrentMessages,
    }
  },
  {
    persist: {
      key: 'ai-chat-store',
      storage: localStorage,
      pick: ['sessions', 'allSessionMessages'], // 持久化会话列表和消息
    },
  },
)
