import request from '@/utils/request'
import type { UserInfo } from './user/user'
import type { ApiResponse } from '@/api/HttpRespones'

// 登录数据类型
export interface LoginData {
  userInfo: UserInfo
  accessToken: string
  refreshToken: string
}

// 刷新token响应类型
export interface RefreshTokenData {
  accessToken: string
  refreshToken: string
}

// 登录响应类型
export type LoginResponseType = ApiResponse<LoginData>

enum LoginApi {
  LOGIN_URL = '/web/auth/login',
  REFRESH_TOKEN_URL = '/web/auth/refreshToken',
}

// 登录api
export const Login = (data: { phone: string; password: string }) => {
  return request.post<LoginData>(LoginApi.LOGIN_URL, data)
}

// 刷新token api
export const RefreshToken = (refreshToken: string) => {
  return request.get<RefreshTokenData>(LoginApi.REFRESH_TOKEN_URL, {
    params: { refreshToken }
  })
}
