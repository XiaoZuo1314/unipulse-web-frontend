import request from '@/utils/request'

// 点赞/收藏请求参数
export interface LikeOrCollectionParams {
  likeOrCollectionId: string // 笔记ID
  publishUid: string // 发布者uid
  type: number // 1:点赞笔记, 2:点赞评论, 3:收藏图片, 4:收藏专辑
}

/**
 * 点赞或收藏笔记（同一个接口，通过type区分）
 * @param params 请求参数
 */
export const toggleLikeOrCollection = async (params: LikeOrCollectionParams) => {
  return request.post('/web/likeOrCollection/likeOrCollectionByDTO', params)
}

/**
 * 查询是否已点赞/收藏
 * @param params 请求参数
 * @returns boolean 是否已点赞/收藏
 */
export const checkLikeOrCollection = async (params: LikeOrCollectionParams): Promise<boolean> => {
  const res = await request.post('/web/likeOrCollection/isLikeOrCollection', params)
  return (res as any).data === true
}
