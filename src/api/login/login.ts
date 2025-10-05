import request from '@/utils/request'

interface LoginResponseType {
  token: string
  nickname: string
  username: string
  userId: string
}

enum LoginApi {
  LOGIN_URL = '/auth/login',
}

// 登录api
export const Login = (data: { username: string; password: string }) => {
  return request.post<LoginResponseType>(LoginApi.LOGIN_URL, data)
}
