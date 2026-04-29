<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { UploadProps, UploadUserFile, FormInstance, FormRules } from 'element-plus'
import { Plus, ArrowLeft, EditPen, UploadFilled, Delete } from '@element-plus/icons-vue'
import { getAllTagList, saveNote, getCategoryTree } from '@/api/publish/publish'
import type { TagItem, NoteData, CategoryItem } from '@/api/publish/type'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/userStore'
import { onBeforeRouteLeave } from 'vue-router'
import { checkSensitiveWords } from '@/utils/sensitiveWords'

// 草稿数据结构
interface DraftNote {
  id: string
  title: string
  content: string
  category: string
  visibleType: string
  images: string[]
  createdAt: number
}

const hasUploaded = ref(false)
const fileList = ref<UploadUserFile[]>([])
const userStore = useUserStore()
const isSubmitting = ref(false)

// 上传类型：image | video
const uploadType = ref<'image' | 'video'>('image')
const videoFile = ref<File | null>(null)
const videoPreviewUrl = ref('')

// 草稿箱相关
const drawerVisible = ref(false)
const draftList = ref<DraftNote[]>([])
const DRAFT_STORAGE_KEY = 'note-drafts'

// 表单数据
const formData = ref({
  title: '',
  content: '',
  category: '',
  visibleType: '',
  selectedTags: [] as string[],
})

// 分类列表
const categoryList = ref<CategoryItem[]>([])

// 加载分类
const loadCategories = async () => {
  try {
    const res = await getCategoryTree()
    if (res.code === 200 && res.data) {
      categoryList.value = res.data
    }
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

// 可见类型
const visibleTypeOptions = ref([
  { label: '公开可见', value: 'public' },
  { label: '仅我可见', value: 'private' },
  { label: '仅互关可见', value: 'friends' },
])

// 表单引用
const formRef = ref<FormInstance>()

// 表单验证规则
const rules: FormRules = {
  title: [{ max: 20, message: '标题不能超过20个字符', trigger: 'blur' }],
  content: [{ max: 1000, message: '内容不能超过1000个字符', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
}

// 推荐标签
const tagList = ref<TagItem[]>([])

// 加载标签
const loadTags = async () => {
  try {
    const res = await getAllTagList()
    if (res.code === 200 && res.data) {
      tagList.value = res.data
    }
  } catch (error) {
    console.error('加载标签失败:', error)
  }
}

// 点击标签插入到正文
const insertTag = (tagId: string, tagTitle: string) => {
  const tagText = `#${tagTitle}`
  const content = formData.value.content

  // 在光标位置或末尾插入标签
  formData.value.content = content ? content + ' ' + tagText : tagText

  // 从标签列表中移除已添加的标签
  const index = tagList.value.findIndex((tag) => tag.id === tagId)
  if (index > -1) {
    tagList.value.splice(index, 1)
  }
}

// 新增标签弹窗
const showTagDialog = ref(false)
const newTagName = ref('')

// 打开新增标签弹窗
const openTagDialog = () => {
  newTagName.value = ''
  showTagDialog.value = true
}

// 关闭新增标签弹窗
const closeTagDialog = () => {
  showTagDialog.value = false
  newTagName.value = ''
}

// 创建并应用标签
const createAndApplyTag = () => {
  if (!newTagName.value.trim()) {
    return
  }
  const tagText = `#${newTagName.value.trim()}`
  const content = formData.value.content
  formData.value.content = content ? content + ' ' + tagText : tagText
  closeTagDialog()
}

// 从正文内容中提取标签
const extractTags = (content: string): string[] => {
  const tagRegex = /#([^\s#]+)/g
  const tags: string[] = []
  let match
  while ((match = tagRegex.exec(content)) !== null) {
    tags.push(match[1])
  }
  return tags
}

// 获取图片宽高
const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({ width: img.width, height: img.height })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image'))
    }
    img.src = url
  })
}

// 提交发布
const handleSubmit = async () => {
  // 验证表单
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.warning('请填写完整信息')
      return
    }

    // 检查分类
    if (!formData.value.category) {
      ElMessage.warning('请选择分类')
      return
    }

    // 根据上传类型检查文件
    const isVideoMode = uploadType.value === 'video'
    if (isVideoMode) {
      if (!videoFile.value) {
        ElMessage.warning('请上传视频')
        return
      }
    } else {
      if (fileList.value.length === 0) {
        ElMessage.warning('请至少上传一张图片')
        return
      }
    }

    // 检查敏感词
    const titleSensitiveWords = checkSensitiveWords(formData.value.title)
    const contentSensitiveWords = checkSensitiveWords(formData.value.content)
    const allSensitiveWords = [...new Set([...titleSensitiveWords, ...contentSensitiveWords])]

    if (allSensitiveWords.length > 0) {
      ElMessageBox.alert(
        `您的内容包含敏感词：${allSensitiveWords.join('、')}，请修改后重新发布`,
        '内容审核提示',
        { confirmButtonText: '重新编辑', type: 'warning' },
      )
      return
    }

    // 获取文件
    const files: File[] = []
    if (isVideoMode && videoFile.value) {
      files.push(videoFile.value)
    } else {
      fileList.value.forEach((item) => {
        if (item.raw) {
          files.push(item.raw)
        }
      })
    }

    // 获取封面宽高（仅图片模式）
    let coverWidth = 0
    let coverHeight = 0
    if (!isVideoMode && files.length > 0) {
      try {
        const dimensions = await getImageDimensions(files[0])
        coverWidth = dimensions.width
        coverHeight = dimensions.height
      } catch (error) {
        console.error('获取图片尺寸失败:', error)
      }
    }

    // 从正文提取标签
    const tags = extractTags(formData.value.content)

    // 构建笔记数据
    const noteData: NoteData = {
      title: formData.value.title,
      content: formData.value.content,
      cid: formData.value.category,
      cpid: formData.value.category,
      tagList: tags,
      count: files.length,
      visibleStatus: getVisibleStatusCode(formData.value.visibleType),
      status: '1',
      noteCoverWidth: coverWidth,
      noteCoverHeight: coverHeight,
      noteType: isVideoMode ? 1 : 0, // 0=图文，1=视频
      uid: userStore.getUserId(),
      username: userStore.getUsername(),
      avatar: userStore.getAvatar(),
    }

    try {
      const res = await saveNote(noteData, files)
      if (res.code === 200) {
        ElMessage.success('发布成功')
        // 重置表单
        formData.value = {
          title: '',
          content: '',
          category: '',
          visibleType: '',
          selectedTags: [],
        }
        fileList.value = []
        videoFile.value = null
        videoPreviewUrl.value = ''
        uploadType.value = 'image'
        hasUploaded.value = false
        // 重新加载标签
        await loadTags()
      } else {
        ElMessage.error(res.msg || '发布失败')
      }
    } catch (error) {
      console.error('发布失败:', error)
      ElMessage.error('发布失败，请重试')
    }
  })
}

// 获取可见状态码
const getVisibleStatusCode = (value: string): number => {
  const map: Record<string, number> = {
    public: 1,
    private: 0,
    friends: 2,
  }
  return map[value] ?? 1
}

// 页面加载时获取标签
onMounted(() => {
  loadTags()
  loadCategories()
})

// 检查是否有内容需要保存
const hasContent = computed(() => {
  return (
    fileList.value.length > 0 ||
    videoFile.value !== null ||
    formData.value.title ||
    formData.value.content
  )
})

// 清空内容
const clearContent = () => {
  hasUploaded.value = false
  fileList.value = []
  videoFile.value = null
  videoPreviewUrl.value = ''
  uploadType.value = 'image'
  formData.value = {
    title: '',
    content: '',
    category: '',
    visibleType: '',
    selectedTags: [],
  }
}

// 返回上一页
const goBack = () => {
  if (hasContent.value) {
    ElMessageBox.confirm('是否保存到草稿箱？', '提示', {
      confirmButtonText: '保存',
      cancelButtonText: '不保存',
      type: 'warning',
    })
      .then(() => {
        saveDraft()
        clearContent()
      })
      .catch(() => {
        clearContent()
      })
  } else {
    clearContent()
  }
}

// 保存草稿到 localStorage
const saveDraft = () => {
  const draft: DraftNote = {
    id: Date.now().toString(),
    title: formData.value.title,
    content: formData.value.content,
    category: formData.value.category,
    visibleType: formData.value.visibleType,
    images: fileList.value.map((f) => f.url as string).filter(Boolean),
    createdAt: Date.now(),
  }

  const drafts = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || '[]')
  drafts.unshift(draft)
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts))
  ElMessage.success('已保存到草稿箱')
}

// 加载草稿列表
const loadDrafts = () => {
  draftList.value = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || '[]')
}

// 格式化草稿时间
const formatDraftTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } else if (diffDays === 1) {
    return '昨天'
  } else if (diffDays < 7) {
    return `${diffDays}天前`
  } else {
    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
  }
}

// 恢复草稿
const restoreDraft = (draft: DraftNote) => {
  formData.value = {
    title: draft.title,
    content: draft.content,
    category: draft.category,
    visibleType: draft.visibleType,
    selectedTags: [],
  }
  fileList.value = draft.images.map((url, index) => ({
    name: `image-${index}`,
    url,
  }))
  hasUploaded.value = true
  drawerVisible.value = false
}

// 删除草稿
const deleteDraft = (id: string) => {
  draftList.value = draftList.value.filter((d) => d.id !== id)
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftList.value))
  ElMessage.success('草稿已删除')
}

// 页面退出确认
onBeforeRouteLeave((to, from, next) => {
  if (hasContent.value) {
    ElMessageBox.confirm('是否保存到草稿箱？', '提示', {
      confirmButtonText: '保存',
      cancelButtonText: '不保存',
      type: 'warning',
    })
      .then(() => {
        saveDraft()
        next()
      })
      .catch(() => {
        next()
      })
  } else {
    next()
  }
})

// 字数统计
const titleCount = computed(() => formData.value.title.length)
const contentCount = computed(() => formData.value.content.length)

// 智能标题下拉菜单
const smartTitleVisible = ref(false)

// 将文件转换为 Base64/Data URL
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}

const handleFileChange: UploadProps['onChange'] = async (uploadFile, uploadFiles) => {
  console.log('文件变化:', uploadFile, 'uploadFiles', uploadFiles)
  // 为每个文件生成 Base64/Data URL
  const filesWithUrl = await Promise.all(
    uploadFiles.map(async (file) => {
      if (!file.url && file.raw) {
        const base64Url = await fileToBase64(file.raw)
        file.url = base64Url
      }
      return file
    }),
  )

  fileList.value = filesWithUrl
  if (filesWithUrl.length > 0) {
    hasUploaded.value = true
  } else {
    hasUploaded.value = false
  }
}

// 处理视频上传
const handleVideoChange: UploadProps['onChange'] = async (uploadFile) => {
  if (!uploadFile.raw) return

  // 检查文件大小（100MB）
  const maxSize = 100 * 1024 * 1024
  if (uploadFile.raw.size > maxSize) {
    ElMessage.warning('视频文件不能超过100MB')
    return
  }

  videoFile.value = uploadFile.raw
  videoPreviewUrl.value = URL.createObjectURL(uploadFile.raw)
  hasUploaded.value = true
}

// 清空视频
const clearVideo = () => {
  videoFile.value = null
  videoPreviewUrl.value = ''
  hasUploaded.value = false
}

const dialogImageUrl = ref('')
const dialogVisible = ref(false)

const handleRemove: UploadProps['onRemove'] = (uploadFile, uploadFiles) => {
  console.log('删除文件:', uploadFile, uploadFiles)
  if (uploadFiles.length === 0) {
    hasUploaded.value = false
  }
}

const handlePictureCardPreview: UploadProps['onPreview'] = (uploadFile) => {
  dialogImageUrl.value = uploadFile.url!
  dialogVisible.value = true
}
</script>

<template>
  <div class="p-10 h-[calc(100vh-84px)] overflow-y-auto scrollbar-hide">
    <!-- 拖拽区 -->
    <div v-if="!hasUploaded" class="w-full h-[85vh] p-6 bg-white rounded-lg shadow-md">
      <div class="flex justify-between mb-4 text-xl font-semibold">
        <div class="flex gap-6">
          <span
            :class="
              uploadType === 'image'
                ? 'border-b-2 border-[#409eff] text-[#409eff]'
                : 'text-gray-400 cursor-pointer hover:text-gray-600'
            "
            @click="uploadType = 'image'"
          >
            上传图片
          </span>
          <span
            :class="
              uploadType === 'video'
                ? 'border-b-2 border-[#409eff] text-[#409eff]'
                : 'text-gray-400 cursor-pointer hover:text-gray-600'
            "
            @click="uploadType = 'video'"
          >
            上传视频
          </span>
        </div>
        <span
          class="border-b-2 border-[#409eff] cursor-pointer hover:text-[#409eff] transition-colors"
          @click="drawerVisible = true; loadDrafts()"
        >
          草稿箱
        </span>
      </div>

      <!-- 图片上传区 -->
      <div v-show="uploadType === 'image'" class="h-[calc(100%-45px)]">
        <el-upload
          class="h-full upload-demo"
          drag
          action="#"
          :auto-upload="false"
          multiple
          accept="image/*"
          :on-change="handleFileChange"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            <span class="block mb-2 text-base font-medium">拖拽图片到此上传</span>
            <em class="text-sm">点击我上传</em>
          </div>
          <template #tip>
            <div class="mb-2 text-base font-medium"></div>
          </template>
        </el-upload>
      </div>

      <!-- 视频上传区 -->
      <div v-show="uploadType === 'video'" class="h-[calc(100%-45px)]">
        <el-upload
          class="h-full upload-demo"
          drag
          action="#"
          :auto-upload="false"
          accept="video/*"
          :limit="1"
          :on-change="handleVideoChange"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            <span class="block mb-2 text-base font-medium">拖拽视频到此上传</span>
            <em class="text-sm">点击我上传</em>
          </div>
          <template #tip>
            <div class="mb-2 text-base font-medium">视频格式：mp4/mov/avi，视频不超过100MB</div>
          </template>
        </el-upload>
      </div>
    </div>

    <!-- 已上传图片/视频 -->
    <div v-else class="flex flex-col w-full p-6 bg-white rounded-lg shadow-md">
      <!-- 顶部标题栏 -->
      <div class="flex items-center mb-5">
        <el-icon
          class="text-6xl text-[#999999] cursor-pointer mr-3 transition-colors hover:text-[#409eff]"
          @click="goBack"
        >
          <ArrowLeft />
        </el-icon>
        <span class="text-xl font-semibold text-[#1a1a1a]">
          {{ uploadType === 'video' ? '发布视频' : '发布图文' }}
        </span>
      </div>

      <el-dialog v-model="dialogVisible" width="80%">
        <img w-full :src="dialogImageUrl" alt="Preview Image" />
      </el-dialog>

      <!-- 新增标签弹窗 -->
      <el-dialog
        v-model="showTagDialog"
        title="新增标签模板"
        width="400px"
        :close-on-click-modal="false"
      >
        <el-form label-position="top">
          <el-form-item label="标题名称">
            <el-input
              v-model="newTagName"
              placeholder="请输入标签"
              maxlength="20"
              show-word-limit
              @keyup.enter="createAndApplyTag"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="closeTagDialog">取消</el-button>
          <el-button type="primary" @click="createAndApplyTag">创建并应用</el-button>
        </template>
      </el-dialog>

      <!-- 滚动区域：图片预览区 + 表单内容 -->
      <div class="flex-1 overflow-y-auto">
        <!-- 图片预览区 -->
        <div v-if="uploadType === 'image'" class="mb-6">
          <div class="text-xl font-semibold text-[#1a1a1a] mb-3">
            图片编辑
            <span class="text-sm text-[#999999]"
              >({{ fileList.length }}/{{ fileList.length }})</span
            >
          </div>
          <div class="image-upload">
            <el-upload
              v-model:file-list="fileList"
              action="#"
              :auto-upload="false"
              list-type="picture-card"
              :on-preview="handlePictureCardPreview"
              :on-remove="handleRemove"
            >
              <el-icon><Plus /></el-icon>
            </el-upload>
          </div>
        </div>

        <!-- 视频预览区 -->
        <div v-else class="mb-6">
          <div class="text-xl font-semibold text-[#1a1a1a] mb-3">视频预览</div>
          <div class="relative">
            <video
              :src="videoPreviewUrl"
              controls
              class="max-h-[300px] rounded-lg bg-black"
            ></video>
            <el-button
              type="danger"
              size="small"
              class="absolute top-2 right-2"
              @click="clearVideo"
            >
              删除视频
            </el-button>
          </div>
        </div>

        <!-- 正文内容表单 -->
        <el-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-position="top"
          @submit.prevent
        >
          <!-- 标题输入 -->
          <div class="text-xl font-semibold text-[#1a1a1a] mb-4">正文内容</div>
          <el-form-item prop="title" class="mb-4">
            <template #default>
              <div class="flex items-center gap-3">
                <el-input
                  v-model="formData.title"
                  placeholder="填写标题会有更多赞哦~"
                  maxlength="20"
                  show-word-limit
                  class="flex-1 title-input-custom"
                />
                <!-- <el-dropdown trigger="click" v-model="smartTitleVisible">
                  <el-button
                    class="flex items-center gap-1.5 px-4 py-3 border border-[#e0e0e0] rounded-md bg-[#f8f8f8] text-sm text-[#333333] cursor-pointer transition-all hover:bg-[#f0f0f0] whitespace-nowrap"
                  >
                    <el-icon class="text-[#4a6cf7] text-base"><EditPen /></el-icon>
                    智能标题
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>AI生成标题</el-dropdown-item>
                      <el-dropdown-item>热门标题推荐</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown> -->
              </div>
            </template>
          </el-form-item>

          <!-- 正文输入 -->
          <el-form-item prop="content" class="mb-4">
            <el-input
              v-model="formData.content"
              type="textarea"
              placeholder="输入正文描述，真诚有价值的分享予人温暖"
              :rows="8"
              maxlength="1000"
              show-word-limit
              class="content-textarea-custom"
            />
          </el-form-item>

          <!-- 标签选择 -->
          <div class="mt-2">
            <div class="flex flex-wrap gap-2">
              <span
                v-for="tag in tagList"
                :key="tag.id"
                class="px-3 py-1.5 rounded-md text-sm text-[#666666] cursor-pointer transition-all select-none bg-[#f5f5f5] hover:bg-[#e8e8e8]"
                @click="insertTag(tag.id, tag.title)"
              >
                #{{ tag.title }}
              </span>
              <!-- 新增标签按钮 -->
              <span
                class="px-3 py-1.5 rounded-md text-sm text-[#409eff] cursor-pointer transition-all select-none bg-[#e6f4ff] hover:bg-[#d6efff] border border-dashed border-[#409eff]"
                @click="openTagDialog"
              >
                + 新增标签
              </span>
            </div>
          </div>

          <!-- 分类选择 -->
          <el-form-item prop="category">
            <template #default>
              <div class="flex items-center gap-3" style="margin-top: 20px">
                <span class="text-sm text-[#666666] whitespace-nowrap">选择分类：</span>
                <el-select
                  v-model="formData.category"
                  placeholder="请选择要发布的分类"
                  class="flex-1 category-select-custom"
                  style="width: 240px"
                >
                  <el-option
                    v-for="item in categoryList"
                    :key="item.id"
                    :label="item.title"
                    :value="item.id"
                  />
                </el-select>
              </div>
            </template>
          </el-form-item>

          <!-- 可见性选择 -->
          <el-form-item prop="visibleType">
            <template #default>
              <div class="flex items-center gap-3">
                <span class="text-sm text-[#666666] whitespace-nowrap">可见范围：</span>
                <el-select
                  v-model="formData.visibleType"
                  placeholder="请选择可见范围"
                  class="flex-1 category-select-custom"
                  style="width: 240px"
                >
                  <el-option
                    v-for="item in visibleTypeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </div>
            </template>
          </el-form-item>
        </el-form>
      </div>

      <!-- 按钮固定在底部 -->
      <div class="flex justify-start gap-1 pt-4 mt-4 border-t">
        <el-button type="primary" :loading="isSubmitting" @click="handleSubmit">
          发布
        </el-button>
        <el-button :disabled="isSubmitting" @click="goBack">取消</el-button>
      </div>
    </div>

    <!-- 草稿箱抽屉 -->
    <el-drawer v-model="drawerVisible" title="草稿箱" direction="rtl" size="400px">
      <div v-if="draftList.length === 0" class="py-10 text-center text-gray-400">暂无草稿</div>
      <div v-else class="space-y-4">
        <div
          v-for="draft in draftList"
          :key="draft.id"
          class="p-4 transition-shadow border rounded-lg hover:shadow-md"
        >
          <div class="flex gap-3 mb-3">
            <img
              v-if="draft.images[0]"
              :src="draft.images[0]"
              class="flex-shrink-0 object-cover w-16 h-16 rounded"
            />
            <div
              v-else
              class="flex items-center justify-center flex-shrink-0 w-16 h-16 bg-gray-100 rounded"
            >
              <el-icon class="text-2xl text-gray-300"><EditPen /></el-icon>
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-medium truncate">{{ draft.title || '无标题' }}</div>
              <div class="mt-1 text-sm text-gray-400 truncate">
                {{ draft.content || '无内容' }}
              </div>
              <div class="mt-2 text-xs text-gray-400">
                {{ formatDraftTime(draft.createdAt) }}
              </div>
            </div>
          </div>
          <div class="flex justify-end gap-2">
            <el-button size="small" @click="deleteDraft(draft.id)">
              <el-icon class="mr-1"><Delete /></el-icon>
              删除
            </el-button>
            <el-button size="small" type="primary" @click="restoreDraft(draft)">
              继续编辑
            </el-button>
          </div>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<style lang="scss" scoped>
.publish-container {
  padding: 40px;
  height: calc(100vh - 84px);

  .creator-container {
    width: 100%;
    height: 100%;
    background-color: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    padding: 24px;

    .header {
      font-size: 20px;
      font-weight: 600;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;

      span {
        border-bottom: 2px solid #409eff;
      }
    }

    .content {
      height: calc(100% - 45px);

      .tips {
        font-size: 16px;
        font-weight: 500;
        margin-bottom: 8px;
      }

      :deep(.el-upload) {
        height: 80%;
        border: 2px dashed #d9d9d9;
        border-radius: 6px;
        background-color: #fafafa;
      }

      :deep(.el-upload-dragger) {
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background-color: #f7f7f7;
      }
    }
  }

  .preview-container {
    // 顶部标题栏
    .header-bar {
      display: flex;
      align-items: center;
      margin-bottom: 20px;

      .back-icon {
        font-size: 24px;
        color: #999999;
        cursor: pointer;
        margin-right: 12px;
        transition: color 0.2s;

        &:hover {
          color: #409eff;
        }
      }

      .header-title {
        font-size: 20px;
        font-weight: 600;
        color: #1a1a1a;
      }
    }

    // 图片预览区
    .image-preview-section {
      margin-bottom: 24px;

      .section-title {
        font-size: 20px;
        font-weight: 600;
        color: #1a1a1a;
        margin-bottom: 12px;
      }

      .image-list {
        :deep(.el-upload-list__item),
        :deep(.el-upload) {
          width: 98px;
          height: 98px;
          border-radius: 4px;
        }
      }
    }

    // 表单区域
    .content-form {
      .form-section-title {
        font-size: 20px;
        font-weight: 600;
        color: #1a1a1a;
        margin-bottom: 16px;
      }

      // 标题输入区
      :deep(.title-form-item) {
        margin-bottom: 16px;

        .el-form-item__content {
          line-height: 1;
        }
      }

      .title-input-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;

        .title-input {
          flex: 1;

          :deep(.el-input__wrapper) {
            padding: 12px 16px;
            border-radius: 6px;
            border: 1px solid #e0e0e0;
            box-shadow: none;

            &:hover {
              border-color: #c0c4cc;
            }

            &.is-focus {
              border-color: #409eff;
            }
          }

          :deep(.el-input__inner) {
            font-size: 16px;
            color: #333333;

            &::placeholder {
              color: #999999;
            }
          }

          :deep(.el-input__count) {
            color: #999999;
            font-size: 14px;
          }
        }

        .smart-title-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 12px 16px;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          background-color: #f8f8f8;
          font-size: 14px;
          color: #333333;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;

          &:hover {
            background-color: #f0f0f0;
          }

          .btn-icon {
            color: #4a6cf7;
            font-size: 16px;
          }
        }
      }

      // 正文输入区
      :deep(.content-form-item) {
        margin-bottom: 16px;

        .el-form-item__content {
          line-height: 1;
        }

        .content-textarea {
          :deep(.el-textarea__inner) {
            padding: 16px;
            border-radius: 6px;
            border: 1px solid #e0e0e0;
            box-shadow: none;
            font-size: 16px;
            color: #333333;
            resize: vertical;
            min-height: 200px;

            &::placeholder {
              color: #999999;
            }

            &:hover {
              border-color: #c0c4cc;
            }

            &:focus {
              border-color: #409eff;
            }
          }

          :deep(.el-input__count) {
            color: #999999;
            font-size: 14px;
          }
        }
      }

      // 标签选择区
      .tags-section {
        margin-top: 8px;

        .tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .tag-item {
          padding: 6px 12px;
          background-color: #f5f5f5;
          border-radius: 4px;
          font-size: 14px;
          color: #666666;
          cursor: pointer;
          transition: all 0.2s ease;
          user-select: none;

          &:hover {
            background-color: #e8e8e8;
          }

          &.tag-selected {
            background-color: #e6f4ff;
            color: #409eff;
            border: 1px solid #409eff;
          }
        }
      }
    }
  }
}

// Element Plus 深度样式覆盖
:deep(.el-upload-dragger) {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #f7f7f7;
}

:deep(.el-upload) {
  height: 80%;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  background-color: #fafafa;
}

.image-upload {
  :deep(.el-upload-list__item),
  :deep(.el-upload) {
    width: 98px;
    height: 98px;
    border-radius: 4px;
  }
}

.title-input-custom {
  :deep(.el-input__inner) {
    font-size: 16px;
    color: #333333;

    &::placeholder {
      color: #999999;
    }
  }

  :deep(.el-input__count) {
    color: #999999;
    font-size: 14px;
  }
}

// 隐藏滚动条
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}
</style>
