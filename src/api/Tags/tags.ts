import request from '@/utils/request'

// 定义标签接口数据类型
export interface Categories {
  total: number
  rows: Row[]
}

export interface Row {
  categoryId: number
  categoryName: string
  categoryDescription: string
  sortOrder: number
  isActive: number
  createdAt: string
  updatedAt: string
}

enum CategoriesApi {
  CATEGORY_LIST = '/categories/categoriesNav/list',
}

export const getCategoryList = () => {
  return request.get<Categories>(CategoriesApi.CATEGORY_LIST)
}
