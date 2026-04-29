// 标签项
export interface TagItem {
  id: string
  title: string
  likeCount: number | null
  sort: number
}

// 标签列表响应
export interface TagListResponse {
  tags: TagItem[]
}

// 分类项
export interface CategoryItem {
  id: string
  pid: string
  children: CategoryItem[]
  title: string
  likeCount: number
}

// 笔记数据
export interface NoteData {
  title: string
  content: string
  cid: string
  cpid: string
  noteCover?: string
  noteCoverHeight?: number
  noteCoverWidth?: number
  urls?: string[]
  tagList?: string[]
  count?: number
  type?: number
  noteType?: number
  uid?: string
  username?: string
  avatar?: string
  visibleStatus?: number
  status?: string
}
