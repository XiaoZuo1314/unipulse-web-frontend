// 评论项
export interface CommentItem {
  id: string
  pid: string
  nid: string
  uid: string
  username: string
  avatar: string
  noteUid: string
  replyId: string
  replyUid: string
  replyUsername?: string
  replyAvatar?: string
  content: string
  level: number
  time: number
  likeCount: number
  isLike: boolean
  twoCommentCount: number
  children?: CommentItem[]  // 二级评论列表
}

// 分页数据
export interface CommentPageData {
  records: CommentItem[]
  total: number
}

// 发布评论参数
export interface CommentParams {
  nid: string        // 笔记ID
  noteUid: string    // 笔记作者ID
  pid: string        // 父评论ID (一级评论传0)
  replyId?: string   // 回复的评论ID (二级评论)
  replyUid?: string  // 被回复用户ID (二级评论)
  level?: number     // 层级 (1或2)
  content: string    // 评论内容
}
