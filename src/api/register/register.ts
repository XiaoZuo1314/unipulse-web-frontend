import request, { type Result } from '@/utils/request'
// 注册接口地址
enum RegisterApi {
  REGISTER_URL = '/auth/register',
}

// 注册
export const Register = (data: { username: string; password: string; nickname: string }) => {
  return request.post<Result>(RegisterApi.REGISTER_URL, data)
}
