import { ElMessage } from 'element-plus'
import axios, {
  type AxiosInstance,
  type AxiosError,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
  AxiosHeaders,
} from 'axios'
import { useUserStore } from '@/stores/userStore'

// 正在刷新token的标志
let isRefreshing = false
// 等待队列，存储token刷新期间需要重试的请求
let requestsQueue: Array<(token: string) => void> = []

// 获取 accessToken 的辅助函数
const getAccessToken = (): string => {
  try {
    const userStoreData = localStorage.getItem('user-store')
    if (userStoreData) {
      return JSON.parse(userStoreData).accessToken || ''
    }
  } catch (e) {
    console.error('解析 accessToken 失败:', e)
  }
  return ''
}

// 清除认证信息的辅助函数
const clearAuth = (): void => {
  const userStore = useUserStore()
  userStore.clearUserInfo()
}

// 数据返回的接口
export interface Result {
  code: number
  msg: string
  message: string
}

// 请求响应参数，包含data
export interface ResultData<T = any> extends Result {
  data?: T
}

const URL: string = '/api'

enum RequestEnums {
  TIMEOUT = 20000,
  OVERDUE = 600, // 登录失效（refreshToken也过期）
  TOKEN_EXPIRED = 501, // token过期，需要刷新（匹配后端返回的code）
  FAIL = 999, // 请求失败
  SUCCESS = 200, // 请求成功
}

const config: InternalAxiosRequestConfig = {
  baseURL: URL as string,
  timeout: RequestEnums.TIMEOUT as number,
  withCredentials: true,
  headers: new AxiosHeaders(),
}

class RequestHttp {
  service: AxiosInstance

  public constructor(config: InternalAxiosRequestConfig) {
    this.service = axios.create(config)

    /**
     * 请求拦截器
     */
    this.service.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = getAccessToken()
        // 只有当 token 存在且不为空时才添加到请求头
        if (token) {
          config.headers['accessToken'] = token
        }
        return config
      },
      (error: AxiosError) => {
        return Promise.reject(error)
      },
    )

    /**
     * 响应拦截器
     */
    this.service.interceptors.response.use(
      (response: AxiosResponse) => {
        const { data } = response

        // token过期，执行无感刷新
        if (data.code === RequestEnums.TOKEN_EXPIRED) {
          const originalRequest = response.config

          // 如果正在刷新，将请求加入队列
          if (isRefreshing) {
            return new Promise((resolve) => {
              requestsQueue.push((newToken: string) => {
                originalRequest.headers['accessToken'] = newToken
                resolve(this.service(originalRequest))
              })
            })
          }

          // 开始刷新token
          isRefreshing = true

          return new Promise((resolve, reject) => {
            const userStore = useUserStore()

            // 调用刷新token方法
            userStore
              .getNewToken()
              .then((tokens) => {
                if (tokens) {
                  // 刷新成功，执行队列中的所有请求
                  requestsQueue.forEach((cb) => cb(tokens.accessToken))
                  requestsQueue = []

                  // 重试当前请求
                  originalRequest.headers['accessToken'] = tokens.accessToken
                  resolve(this.service(originalRequest))
                } else {
                  // 刷新失败，清除登录信息
                  clearAuth()
                  ElMessage.error('登录已过期，请重新登录')
                  reject(data)
                }
              })
              .catch((error) => {
                // 刷新异常，清除登录信息
                clearAuth()
                ElMessage.error('登录已过期，请重新登录')
                reject(error)
              })
              .finally(() => {
                isRefreshing = false
              })
          })
        }

        // 登录完全失效（refreshToken也过期了）
        if (data.code === RequestEnums.OVERDUE) {
          clearAuth()
          ElMessage.error('登录已过期，请重新登录')
          return Promise.reject(data)
        }

        return data
      },
      (error: AxiosError) => {
        const { response } = error
        if (response) {
          this.handleCode(response.status)
        }
        if (!window.navigator.onLine) {
          ElMessage.error('网络连接失败')
        }
        return Promise.reject(error)
      },
    )
  }

  handleCode(code: number): void {
    switch (code) {
      default:
        ElMessage.error('请求失败')
        break
    }
  }

  // 常用方法封装
  get<T>(url: string, params?: object): Promise<ResultData<T>> {
    return this.service.get(url, { params })
  }
  post<T>(url: string, params?: object): Promise<ResultData<T>> {
    return this.service.post(url, params)
  }
  put<T>(url: string, params?: object): Promise<ResultData<T>> {
    return this.service.put(url, params)
  }
  delete<T>(url: string, params?: object): Promise<ResultData<T>> {
    return this.service.delete(url, { params })
  }
}

// 导出一个实例对象
export default new RequestHttp(config)
