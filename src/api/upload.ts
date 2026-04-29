import request from '@/utils/request'

enum UploadApi {
  UPLOAD_IMAGE = '/web/oss/save',
}

/**
 * 上传图片
 * @param file 图片文件
 * @param type 类型（如 avatar, note 等）
 * @returns 图片 URL
 */
export const uploadImage = (file: File, type = 'avatar') => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<string>(`${UploadApi.UPLOAD_IMAGE}/${type}`, formData)
}
