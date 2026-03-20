/**
 * 聊天状态管理
 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import * as chatApi from '@/api/chat/chat'
import type { ChatUser, ChatRecord, WSChatMessage } from '@/api/chat/type'

export const useChatStore = defineStore('chat', () => {
  // ========== 状态 ==========
  // 聊天用户列表
  const chatUserList = ref<ChatUser[]>([])
  // 当前聊天对象的 UID
  const currentChatUserId = ref<string>('')
  // 当前聊天记录
  const chatRecords = ref<ChatRecord[]>([])
  // 加载状态
  const loading = ref(false)
  // 当前接收到的 WebSocket 消息（用于触发 UI 更新）
  const currentMessage = ref<WSChatMessage | null>(null)

  // ========== 计算属性 ==========
  // 当前聊天对象信息
  const currentChatUser = computed(() => {
    return chatUserList.value.find((user) => user.uid === currentChatUserId.value) || null
  })

  // 总未读消息数
  const totalUnread = computed(() => {
    return chatUserList.value.reduce((sum, user) => sum + user.count, 0)
  })

  // ========== 方法 ==========
  /**
   * 获取聊天用户列表
   */
  const fetchChatUserList = async () => {
    try {
      loading.value = true
      const res = await chatApi.getChatUserList()
      if (res.data) {
        chatUserList.value = res.data
        console.log('[ChatStore] 获取聊天用户列表成功:', res.data)
      }
    } catch (error) {
      console.error('[ChatStore] 获取聊天用户列表失败:', error)
    } finally {
      loading.value = false
    }
  }

  /**
   * 获取聊天记录
   */
  const fetchChatRecords = async (acceptUid: string, page: number = 1, size: number = 50) => {
    try {
      loading.value = true
      const res = await chatApi.getAllChatRecord(page, size, acceptUid)
      if (res.data?.records) {
        // 按时间正序排列（旧消息在上）
        chatRecords.value = res.data.records.sort((a, b) => a.timestamp - b.timestamp)
        console.log('[ChatStore] 获取聊天记录成功:', chatRecords.value.length, '条')
      }
    } catch (error) {
      console.error('[ChatStore] 获取聊天记录失败:', error)
    } finally {
      loading.value = false
    }
  }

  /**
   * 发送消息
   */
  const sendMessage = async (sendUid: string, acceptUid: string, content: string) => {
    try {
      await chatApi.sendMsg({
        sendUid,
        acceptUid,
        content,
        msgType: 1,
        chatType: 0,
      })
      console.log('[ChatStore] 发送消息成功')

      // 添加到本地聊天记录（乐观更新）
      const newRecord: ChatRecord = {
        id: Date.now().toString(),
        creator: null,
        createTime: null,
        updater: null,
        updateTime: null,
        sendUid,
        acceptUid,
        content,
        chatType: 0,
        msgType: 1,
        timestamp: Date.now(),
      }
      chatRecords.value.push(newRecord)

      // 更新用户列表中的最后一条消息
      updateUserLastMessage(acceptUid, content)

      return true
    } catch (error) {
      console.error('[ChatStore] 发送消息失败:', error)
      return false
    }
  }

  /**
   * 更新用户列表中的最后一条消息
   */
  const updateUserLastMessage = (uid: string, content: string) => {
    const user = chatUserList.value.find((u) => u.uid === uid)
    if (user) {
      user.content = content
      user.timestamp = Date.now()
    }
  }

  /**
   * 处理 WebSocket 聊天消息 (msgType=1)
   */
  const handleChatMessage = (message: WSChatMessage) => {
    console.log('[ChatStore] 收到聊天消息:', message)
    currentMessage.value = message

    // 如果是当前聊天对象发来的消息，添加到聊天记录
    if (message.sendUid === currentChatUserId.value) {
      const newRecord: ChatRecord = {
        id: Date.now().toString(),
        creator: null,
        createTime: null,
        updater: null,
        updateTime: null,
        sendUid: message.sendUid,
        acceptUid: message.acceptUid,
        content: message.content,
        chatType: message.chatType || 0,
        msgType: message.msgType,
        timestamp: Date.now(),
      }
      chatRecords.value.push(newRecord)
    }

    // 更新用户列表中的最后一条消息
    updateUserLastMessage(message.sendUid, message.content)
  }

  /**
   * 处理聊天用户列表更新 (msgType=5)
   */
  const handleUserListUpdate = (content: ChatUser[]) => {
    console.log('[ChatStore] 收到用户列表更新:', content)
    if (Array.isArray(content)) {
      // 合并新数据，保留本地状态
      content.forEach((newUser) => {
        const existingUser = chatUserList.value.find((u) => u.uid === newUser.uid)
        if (existingUser) {
          Object.assign(existingUser, newUser)
        } else {
          chatUserList.value.push(newUser)
        }
      })
    }
  }

  /**
   * 设置当前聊天对象
   */
  const setCurrentChatUser = (uid: string) => {
    currentChatUserId.value = uid
    chatRecords.value = []
  }

  /**
   * 清除当前消息
   */
  const clearCurrentMessage = () => {
    currentMessage.value = null
  }

  /**
   * 重置状态
   */
  const reset = () => {
    chatUserList.value = []
    currentChatUserId.value = ''
    chatRecords.value = []
    currentMessage.value = null
  }

  return {
    // 状态
    chatUserList,
    currentChatUserId,
    chatRecords,
    loading,
    currentMessage,

    // 计算属性
    currentChatUser,
    totalUnread,

    // 方法
    fetchChatUserList,
    fetchChatRecords,
    sendMessage,
    handleChatMessage,
    handleUserListUpdate,
    setCurrentChatUser,
    clearCurrentMessage,
    reset,
  }
})
