import request from '@/utils/request'

enum UserApi {
  UPDATE_USER = '/web/user/updateUser',
}

// 更新用户信息请求参数类型
export interface UpdateUserParams {
  id: string // 必填
  avatar?: string
  username?: string
  description?: string
  tags?: string
}

/**
 * 更新用户信息
 * @param params 更新参数（id 必填，其他字段按需传入）
 */
export const updateUserInfo = (params: UpdateUserParams) => {
  return request.post<UserInfo>(UserApi.UPDATE_USER, params)
}

// 用户信息类型
export interface UserInfo {
  id: string
  creator: string | null
  createTime: number
  updater: string | null
  updateTime: number
  hsId: number
  username: string
  password: string
  avatar: string
  gender: string
  phone: string
  email: string | null
  description: string | null
  status: string
  birthday: string | null
  address: string | null
  userCover: string
  tags: string | null
  trendCount: number
  followerCount: number
  fanCount: number
  loginIp: string
  loginDate: number
  remark: string | null
}
