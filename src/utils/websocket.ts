/**
 * WebSocket 管理器
 * 用于实时接收消息通知
 */

export interface WSMessage {
  sendUid: string | null
  acceptUid: string
  content: any
  msgType: number
  chatType: number | null
}

export interface CountMessage {
  uid: string
  likeOrCollectionCount: number
  commentCount: number
  followCount: number
}

export type MessageHandler = (data: any) => void

class WebSocketManager {
  private ws: WebSocket | null = null
  private baseUrl: string
  private uid: string
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 3000
  private isManualClose = false
  private messageHandlers: Map<number, MessageHandler[]> = new Map()

  constructor(uid: string, baseUrl: string = 'ws://localhost:8080') {
    this.uid = uid
    this.baseUrl = baseUrl
  }

  /**
   * 连接 WebSocket
   */
  connect(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('[WebSocket] 已连接，无需重复连接')
      return
    }

    const url = `${this.baseUrl}/web/ws/${this.uid}`
    console.log('[WebSocket] 正在连接:', url)

    try {
      this.ws = new WebSocket(url)

      this.ws.onopen = this.handleOpen.bind(this)
      this.ws.onmessage = this.handleMessage.bind(this)
      this.ws.onerror = this.handleError.bind(this)
      this.ws.onclose = this.handleClose.bind(this)
    } catch (error) {
      console.error('[WebSocket] 连接失败:', error)
      this.scheduleReconnect()
    }
  }

  /**
   * 断开连接
   */
  disconnect(): void {
    this.isManualClose = true
    this.stopHeartbeat()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    console.log('[WebSocket] 已断开连接')
  }

  /**
   * 发送消息
   */
  sendMessage(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message = JSON.stringify(data)
      this.ws.send(message)
      console.log('[WebSocket] 发送消息:', data)
    } else {
      console.warn('[WebSocket] 连接未建立，无法发送消息')
    }
  }

  /**
   * 注册消息处理器
   */
  on(msgType: number, handler: MessageHandler): () => void {
    if (!this.messageHandlers.has(msgType)) {
      this.messageHandlers.set(msgType, [])
    }
    this.messageHandlers.get(msgType)!.push(handler)

    // 返回取消订阅函数
    return () => {
      const handlers = this.messageHandlers.get(msgType)
      if (handlers) {
        const index = handlers.indexOf(handler)
        if (index > -1) {
          handlers.splice(index, 1)
        }
      }
    }
  }

  /**
   * 连接成功处理
   */
  private handleOpen(): void {
    console.log('[WebSocket] 连接成功')
    this.reconnectAttempts = 0
    this.startHeartbeat()

    // 触发连接成功事件
    this.triggerHandlers(-1, { type: 'connected' })
  }

  /**
   * 消息接收处理
   */
  private handleMessage(event: MessageEvent): void {
    try {
      const message: WSMessage = JSON.parse(event.data)
      console.log('[WebSocket] 收到消息:', message)

      // 分发到对应类型的处理器
      const handlers = this.messageHandlers.get(message.msgType)
      if (handlers) {
        handlers.forEach((handler) => handler(message))
      }

      // 通用处理器
      const allHandlers = this.messageHandlers.get(-1)
      if (allHandlers) {
        allHandlers.forEach((handler) => handler(message))
      }
    } catch (error) {
      console.error('[WebSocket] 消息解析失败:', error)
    }
  }

  /**
   * 错误处理
   */
  private handleError(error: Event): void {
    console.error('[WebSocket] 连接错误:', error)
  }

  /**
   * 连接关闭处理
   */
  private handleClose(event: CloseEvent): void {
    console.log('[WebSocket] 连接关闭:', event.code, event.reason)
    this.stopHeartbeat()

    if (!this.isManualClose) {
      this.scheduleReconnect()
    }

    // 触发断开事件
    this.triggerHandlers(-1, { type: 'disconnected', code: event.code })
  }

  /**
   * 安排重连
   */
  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WebSocket] 达到最大重连次数，停止重连')
      return
    }

    this.reconnectAttempts++
    const delay = this.reconnectDelay * this.reconnectAttempts

    console.log(`[WebSocket] ${delay / 1000}秒后进行第${this.reconnectAttempts}次重连...`)

    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, delay)
  }

  /**
   * 开始心跳
   */
  private startHeartbeat(): void {
    this.stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, 30000) // 30秒一次心跳
  }

  /**
   * 停止心跳
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  /**
   * 触发处理器
   */
  private triggerHandlers(msgType: number, data: any): void {
    const handlers = this.messageHandlers.get(msgType)
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(data)
        } catch (error) {
          console.error('[WebSocket] 处理器执行失败:', error)
        }
      })
    }
  }

  /**
   * 获取连接状态
   */
  get isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN
  }

  /**
   * 获取连接状态码
   */
  get readyState(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED
  }
}

// 单例实例
let wsInstance: WebSocketManager | null = null

/**
 * 获取 WebSocket 实例
 */
export function getWebSocket(uid: string, baseUrl?: string): WebSocketManager {
  if (!wsInstance || wsInstance['uid'] !== uid) {
    if (wsInstance) {
      wsInstance.disconnect()
    }
    wsInstance = new WebSocketManager(uid, baseUrl)
  }
  return wsInstance
}

/**
 * 关闭 WebSocket 连接
 */
export function closeWebSocket(): void {
  if (wsInstance) {
    wsInstance.disconnect()
    wsInstance = null
  }
}
