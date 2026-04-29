// 单个笔记数据
export interface NoteItem {
  id: string
  title: string
  content: string
  noteCover: string
  noteCoverWidth: number
  noteCoverHeight: number
  uid: string
  username: string | null
  avatar: string | null
  urls: string
  cid: string
  cpid: string
  count: number
  noteType: string | null
  likeCount: number
  collectionCount: number
  commentCount: number
  tagList: string | null
  time: number
  pinned: string
  isFollow: string | null
  isLike: string | null
  isCollection: string | null
  visibleStatus: number
  status: string
  auditStatus: string // "0": 未审核, "1": 已通过, "2": 已驳回
}

// 分页数据
export interface NotePageData {
  records: NoteItem[]
  total: number
  size: number
  current: number
  orders: any[]
  optimizeCountSql: boolean
  searchCount: boolean
  countId: null
  maxLimit: null
  pages: number
}

// API响应格式
export interface NoteApiResponse {
  code: number
  message: string
  data: NotePageData
}
