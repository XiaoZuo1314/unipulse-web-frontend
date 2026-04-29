/**
 * 聊天相关 API 接口
 */
import request from '@/utils/request'
import type { ResultData } from '@/utils/request'
import type { SendMsgParams, ChatRecord, ChatUser, ChatPageData } from './type'

/**
 * 发送消息
 * POST /web/im/chat/sendMsg
 */
export const sendMsg = (params: SendMsgParams): Promise<ResultData<null>> => {
  return request.post('/web/im/chat/sendMsg', params)
}

/**
 * 获取聊天记录
 * GET /web/im/chat/getAllChatRecord/{currentPage}/{pageSize}?acceptUid=xxx
 */
export const getAllChatRecord = (
  currentPage: number,
  pageSize: number,
  acceptUid: string,
): Promise<ResultData<ChatPageData>> => {
  return request.get(`/web/im/chat/getAllChatRecord/${currentPage}/${pageSize}`, {
    acceptUid,
  })
}

/**
 * 获取聊天用户列表
 * GET /web/im/chat/getChatUserList
 */
export const getChatUserList = (): Promise<ResultData<ChatUser[]>> => {
  return request.get('/web/im/chat/getChatUserList')
}

/**
 * 关闭聊天
 * GET /web/im/chat/closeChat/{sendUid}
 */
export const closeChat = (sendUid: string): Promise<ResultData<boolean>> => {
  return request.get(`/web/im/chat/closeChat/${sendUid}`)
}
