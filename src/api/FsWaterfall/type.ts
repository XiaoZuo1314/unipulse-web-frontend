// 瀑布流组件props属性
export interface IWaterFallProps {
  gap: number // 卡片间隔
  column: number // 瀑布流列数
  bottom: number // 距底距离（触底加载更多）
  pageSize: number // 每页数据量
  // 数据请求函数，返回 Promise 类型的卡片数据
  request: (page: number, pageSize: number) => Promise<ICardItem[]>
}
// 定义卡片数据类型
export interface ICardItem {
  id: string | number
  url: string
  width: number
  height: number
  // 自定义属性，用于存储其他数据
  [key: string]: any
}

// 单个卡片计算的位置信息，设置样式
export interface ICardPos {
  width: number
  height: number
  x: number
  y: number
}

// 卡片详细信息
export interface ICardDetail {
  bgColor: string
  title: string
  author: string
  imageHeight: number
  url: string
  avatar?: string
  [key: string]: any
}

export interface IBookCardPos {
  width: number
  imageHeight: number
  cardHeight: number
  x: number
  y: number
}
