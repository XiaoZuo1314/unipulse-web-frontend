import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserInfo } from '@/api/login/user/user'
import type { UpdateUserParams } from '@/api/login/user/user'
import { RefreshToken } from '@/api/login/login'
import { updateUserInfo } from '@/api/login/user/user'

export const useUserStore = defineStore(
  'user',
  () => {
    // 状态
    const userInfo = ref<UserInfo | null>(null)
    const accessToken = ref<string>('')
    const refreshToken = ref<string>('')
    const isAuthenticated = ref(false)

    // 设置用户信息
    const setUserInfo = (user: UserInfo) => {
      userInfo.value = user
      isAuthenticated.value = true
    }

    // 设置 accessToken
    const setAccessToken = (token: string) => {
      accessToken.value = token
    }

    // 设置 refreshToken
    const setRefreshToken = (token: string) => {
      refreshToken.value = token
    }

    // 同时设置双token（兼容旧的setToken方法）
    const setToken = (newToken: string) => {
      accessToken.value = newToken
    }

    // 同时设置双token
    const setTokens = (access: string, refresh: string) => {
      accessToken.value = access
      refreshToken.value = refresh
    }

    // 获取新的token（通过refreshToken）
    const getNewToken = async (): Promise<{ accessToken: string; refreshToken: string } | null> => {
      if (!refreshToken.value) {
        return null
      }
      try {
        const res = await RefreshToken(refreshToken.value)
        if (res.data) {
          accessToken.value = res.data.accessToken
          refreshToken.value = res.data.refreshToken
          return res.data
        }
        return null
      } catch (error) {
        console.error('刷新token失败:', error)
        // 刷新失败，清除用户信息
        clearUserInfo()
        return null
      }
    }

    // 清除用户信息
    const clearUserInfo = () => {
      userInfo.value = null
      accessToken.value = ''
      refreshToken.value = ''
      isAuthenticated.value = false
    }

    // 获取用户ID
    const getUserId = (): string => {
      return userInfo.value?.id || ''
    }

    // 获取用户名
    const getUsername = (): string => {
      return userInfo.value?.username || ''
    }

    // 获取用户头像
    const getAvatar = (): string => {
      return userInfo.value?.avatar || ''
    }

    // 更新用户信息
    const updateUserProfile = async (params: UpdateUserParams) => {
      const res = await updateUserInfo(params)
      if (res.data) {
        setUserInfo(res.data)
      }
      return res
    }

    return {
      userInfo,
      accessToken,
      refreshToken,
      isAuthenticated,
      setUserInfo,
      setAccessToken,
      setRefreshToken,
      setToken,
      setTokens,
      getNewToken,
      clearUserInfo,
      getUserId,
      getUsername,
      getAvatar,
      updateUserProfile,
    }
  },
  {
    persist: {
      key: 'user-store',
      storage: localStorage,
    },
  },
)
