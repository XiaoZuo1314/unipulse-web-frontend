import request from '@/utils/request'
import type { CommentParams, CommentPageData } from './type'
import type { ResultData } from '@/utils/request'

// 获取评论列表
export const getCommentList = (params: {
  currentPage: number
  pageSize: number
  noteId: string
}): Promise<ResultData<CommentPageData>> => {
  const { currentPage, pageSize, noteId } = params
  return request.get(`/web/comment/getCommentWithCommentByNoteId/${currentPage}/${pageSize}`, {
    noteId,
  })
}

// 发布评论
export const saveComment = (data: CommentParams): Promise<void> => {
  return request.post('/web/comment/saveCommentByDTO', data) as any
}
