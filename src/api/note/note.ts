import request from '@/utils/request'
import type { NoteItem, NotePageData } from './type'

/**
 * 获取笔记列表
 * @param currentPage 当前页码
 * @param pageSize 每页大小
 * @param cid 分类ID（可选）
 * @returns 笔记列表数据
 */
export const getNoteList = async (
  currentPage: number,
  pageSize: number,
  cid?: string
): Promise<NotePageData> => {
  const url = cid
    ? `/web/note/getAllPage/${currentPage}/${pageSize}?cid=${cid}`
    : `/web/note/getAllPage/${currentPage}/${pageSize}`
  const res = await request.get(url)
  return (res as any).data
}

/**
 * 获取所有笔记（不分页，用于首页展示）
 * @param cid 分类ID（可选）
 * @returns 笔记列表数据
 */
export const getAllNotes = async (cid?: string): Promise<NotePageData> => {
  return getNoteList(1, 1000, cid)
}

/**
 * 获取笔记详情
 * @param noteId 笔记ID
 * @returns 笔记详情数据
 */
export const getNoteById = async (noteId: string): Promise<NoteItem> => {
  const res = await request.get(`/web/note/getNoteById?noteId=${noteId}`)
  return (res as any).data
}

/**
 * 获取用户动态（发布的笔记/点赞/收藏）
 * @param currentPage 当前页码
 * @param pageSize 每页条数
 * @param userId 用户ID
 * @param type 类型：1=发布的笔记, 2=点赞的笔记, 3=收藏的笔记
 * @returns 笔记列表数据
 */
export const getUserTrend = async (
  currentPage: number,
  pageSize: number,
  userId: string,
  type: number
): Promise<NotePageData> => {
  const res = await request.get(`/web/user/getTrendByUser/${currentPage}/${pageSize}`, {
    userId,
    type,
  })
  return (res as any).data
}

/**
 * 搜索笔记
 * @param keyword 搜索关键词
 * @param currentPage 当前页码
 * @param pageSize 每页大小
 * @returns 笔记列表数据
 */
export const searchNotes = async (
  keyword: string,
  currentPage: number,
  pageSize: number
): Promise<NotePageData> => {
  const res = await request.post(`/web/es/note/getNoteByDTO/${currentPage}/${pageSize}`, {
    keyword,
  })
  return (res as any).data
}

export type { NoteItem, NotePageData }
