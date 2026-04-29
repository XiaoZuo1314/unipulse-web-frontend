import request from '@/utils/request'

// 导航栏项接口
export interface NavbarItem {
  id: string
  creator: string
  createTime: number
  updater: string | null
  updateTime: number
  title: string
  pid: string
  description: string | null
  likeCount: number
  sort: number
  status: string
  children: NavbarItem[]
}

enum NavbarApi {
  NAVBAR_LIST = '/navbar/list',
}

// 获取导航栏列表
export const getNavbarList = () => {
  return request.get<NavbarItem[]>(NavbarApi.NAVBAR_LIST)
}
