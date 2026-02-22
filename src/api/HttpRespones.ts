// 统一响应类型
export interface ApiResponse<T = any> {
  code: number
  msg: string
  data: T
}
