import request from '@/utils/request'
import type { TagItem, NoteData, CategoryItem } from './type'

enum PublishApi {
  GET_ALL_TAGS = '/web/tag/getAllTagList',
  SAVE_NOTE = '/web/note/saveNoteByDTO',
  GET_CATEGORY_TREE = '/web/category/getCategoryTreeData',
}

// 获取所有标签列表
export const getAllTagList = () => {
  return request.get<TagItem[]>(PublishApi.GET_ALL_TAGS)
}

// 获取分类树
export const getCategoryTree = () => {
  return request.get<CategoryItem[]>(PublishApi.GET_CATEGORY_TREE)
}

// 保存笔记
export const saveNote = (noteData: NoteData, uploadFiles: File[]) => {
  const formData = new FormData()
  formData.append('noteData', JSON.stringify(noteData))
  uploadFiles.forEach((file) => {
    formData.append('uploadFiles', file)
  })
  return request.post(PublishApi.SAVE_NOTE, formData)
}
