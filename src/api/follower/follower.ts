import request from '@/utils/request'

/**
 * 关注/取消关注用户
 * @param followerId 被关注者的用户ID
 * @returns Promise<void>
 */
export const followById = async (followerId: string) => {
  return request.get(`/web/follower/followById?followerId=${followerId}`)
}

/**
 * 查询是否已关注该用户
 * @param followerId 被关注者的用户ID
 * @returns boolean 是否已关注
 */
export const isFollow = async (followerId: string): Promise<boolean> => {
  const res = await request.get(`/web/follower/isFollow?followerId=${followerId}`)
  return (res as any).data === true
}
