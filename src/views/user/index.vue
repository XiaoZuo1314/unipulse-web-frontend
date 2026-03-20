<script setup lang="ts">
defineOptions({ name: 'UserCenter' })
import { ref, computed, onMounted, watch } from 'vue'
import { useUserStore } from '@/stores/userStore'
import FsBookCard from '@/components/UniCard.vue'
import { getUserTrend, type NoteItem } from '@/api/note/note'
import { Edit, School as SchoolIcon, Check } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { uploadImage } from '@/api/upload'
import { updateUserInfo } from '@/api/login/user/user'
import type { UpdateUserParams } from '@/api/login/user/user'
import { useRouter } from 'vue-router'
import { schools, schoolsByProvince, provinces, type School } from '@/utils/schools'

// 用户信息
const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)
const router = useRouter()

// 头像上传相关
const avatarUploadRef = ref<HTMLInputElement>()
const isUploadingAvatar = ref(false)
const tempAvatarUrl = ref('')

// 用户名编辑相关
const usernameEditDialogVisible = ref(false)
const editingUsername = ref('')
const isSavingUsername = ref(false)

// 校园认证相关
const schoolCertification = ref<School | null>(null)
const schoolDialogVisible = ref(false)
const searchSchoolKeyword = ref('')
const selectedProvince = ref('')

// 过滤后的学校列表
const filteredSchools = computed(() => {
  let list = schools
  if (selectedProvince.value) {
    list = schoolsByProvince[selectedProvince.value] || []
  }
  if (searchSchoolKeyword.value) {
    const keyword = searchSchoolKeyword.value.toLowerCase()
    list = list.filter((s) => s.name.toLowerCase().includes(keyword))
  }
  return list
})

// 选择学校
const selectSchool = (school: School) => {
  schoolCertification.value = school
  localStorage.setItem('school-certification', JSON.stringify(school))
  schoolDialogVisible.value = false
  ElMessage.success(`已认证为 ${school.name} 学生`)
}

// 打开学校选择弹窗
const openSchoolDialog = () => {
  searchSchoolKeyword.value = ''
  selectedProvince.value = ''
  schoolDialogVisible.value = true
}

// 初始化时从 localStorage 读取校园认证信息
onMounted(() => {
  // 获取用户笔记
  fetchUserNotes()

  // 读取校园认证信息
  const savedSchool = localStorage.getItem('school-certification')
  if (savedSchool) {
    try {
      schoolCertification.value = JSON.parse(savedSchool)
    } catch {
      localStorage.removeItem('school-certification')
    }
  }
})

// 当前选中的标签 (0: 笔记, 1: 收藏, 2: 点赞)
const activeTab = ref(0)
const tabs = ['笔记', '收藏', '点赞']

// 用户笔记数据
const userNotes = ref<NoteItem[]>([])
const collectedNotes = ref<NoteItem[]>([]) // 收藏的笔记
const likedNotes = ref<NoteItem[]>([]) // 点赞的笔记
const loading = ref(false)

// 获取用户笔记
const fetchUserNotes = async () => {
  if (!userInfo.value?.id) return

  try {
    const res = await getUserTrend(1, 100, userInfo.value.id, 1) // type=1 发布的笔记
    userNotes.value = res.records || []
    console.log('用户笔记数量:', userNotes.value.length)
  } catch (error) {
    console.error('获取用户笔记失败:', error)
  }
}

// 获取收藏的笔记
const fetchCollectedNotes = async () => {
  if (!userInfo.value?.id) return
  loading.value = true
  try {
    const res = await getUserTrend(1, 100, userInfo.value.id, 3) // type=3 收藏
    collectedNotes.value = res.records || []
    console.log('收藏笔记数量:', collectedNotes.value.length)
  } catch (error) {
    console.error('获取收藏笔记失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取点赞的笔记
const fetchLikedNotes = async () => {
  if (!userInfo.value?.id) return
  loading.value = true
  try {
    const res = await getUserTrend(1, 100, userInfo.value.id, 2) // type=2 点赞
    likedNotes.value = res.records || []
    console.log('点赞笔记数量:', likedNotes.value.length)
  } catch (error) {
    console.error('获取点赞笔记失败:', error)
  } finally {
    loading.value = false
  }
}

// 监听标签切换，懒加载数据
watch(activeTab, (newTab) => {
  if (newTab === 1 && collectedNotes.value.length === 0) {
    fetchCollectedNotes()
  } else if (newTab === 2 && likedNotes.value.length === 0) {
    fetchLikedNotes()
  }
})

onMounted(() => {
  // 获取用户笔记
  fetchUserNotes()
})

// 性别映射
const genderMap: Record<string, string> = {
  '0': '男',
  '1': '女',
  '2': '保密',
}

// 获取卡片图片高度
const getImageHeight = (note: NoteItem): number => {
  const cardWidth = 200 // 假设卡片宽度为 200px
  // 视频默认 16:9 比例，图片默认 3:4 比例
  if (!note.noteCoverWidth || note.noteCoverWidth === 0) {
    return note.noteType === '1' ? 113 : 267
  }
  return Math.floor((note.noteCoverHeight * cardWidth) / note.noteCoverWidth)
}

// 解析视频 URL（处理 JSON 字符串格式）
const parseVideoUrl = (urls: string | null): string | undefined => {
  if (!urls) return undefined
  if (typeof urls === 'string' && urls.startsWith('[')) {
    try {
      const parsed = JSON.parse(urls)
      return parsed[0] || urls
    } catch {
      return urls
    }
  }
  return urls
}

// ============ 头像上传相关 ============
// 触发头像选择
const handleAvatarClick = () => {
  avatarUploadRef.value?.click()
}

// 头像文件选择处理
const handleAvatarChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  // 验证文件类型
  if (!file.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件')
    return
  }

  // 验证文件大小（5MB）
  if (file.size / 1024 / 1024 > 5) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  // 预览并确认上传
  tempAvatarUrl.value = URL.createObjectURL(file)
  ElMessageBox.confirm('确认更换头像吗？', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'info',
  })
    .then(() => uploadAvatar(file))
    .catch(() => {
      tempAvatarUrl.value = ''
      input.value = '' // 清空选择
    })
}

// 上传头像
const uploadAvatar = async (file: File) => {
  isUploadingAvatar.value = true
  try {
    // 1. 上传图片获取 URL
    const uploadRes = await uploadImage(file, 'avatar')
    if (uploadRes.code === 200 && uploadRes.data) {
      // 2. 更新用户信息
      const updateRes = await updateUserInfo({
        id: userInfo.value!.id,
        avatar: uploadRes.data,
      })
      if (updateRes.code === 200 && updateRes.data) {
        userStore.setUserInfo(updateRes.data)
        ElMessage.success('头像更新成功')
      }
    }
  } catch (error) {
    console.error('头像更新失败:', error)
    ElMessage.error('头像更新失败')
  } finally {
    isUploadingAvatar.value = false
    tempAvatarUrl.value = ''
  }
}

// ============ 用户名编辑相关 ============
// 打开用户名编辑对话框
const openUsernameEdit = () => {
  editingUsername.value = userInfo.value?.username || ''
  usernameEditDialogVisible.value = true
}

// 保存用户名
const saveUsername = async () => {
  const newUsername = editingUsername.value.trim()

  if (!newUsername) {
    ElMessage.warning('用户名不能为空')
    return
  }
  if (newUsername.length < 2 || newUsername.length > 20) {
    ElMessage.warning('用户名长度为 2-20 个字符')
    return
  }
  if (newUsername === userInfo.value?.username) {
    usernameEditDialogVisible.value = false
    return
  }

  isSavingUsername.value = true
  try {
    const res = await updateUserInfo({
      id: userInfo.value!.id,
      username: newUsername,
    })
    if (res.code === 200 && res.data) {
      userStore.setUserInfo(res.data)
      ElMessage.success('用户名修改成功')
      usernameEditDialogVisible.value = false
    }
  } catch (error) {
    console.error('用户名修改失败:', error)
    ElMessage.error('用户名修改失败')
  } finally {
    isSavingUsername.value = false
  }
}
</script>

<template>
  <div class="pt-10">
    <!-- 用户信息头 -->
    <div class="flex justify-center gap-10 user-header">
      <!-- 头像区域 - 支持点击上传 -->
      <div
        class="user-left-avatar w-[172px] h-[172px] rounded-full overflow-hidden relative cursor-pointer group"
        @click="handleAvatarClick"
      >
        <img
          :src="tempAvatarUrl || userInfo?.avatar || '/src/assets/images/头像.jpg'"
          alt="用户头像"
          class="object-cover w-full h-full"
        />
        <!-- 悬停蒙层 -->
        <div
          class="absolute inset-0 flex items-center justify-center transition-opacity opacity-0 bg-black/50 group-hover:opacity-100"
        >
          <span class="text-4xl text-white" :class="{ 'animate-spin': isUploadingAvatar }">📷</span>
        </div>
        <!-- 隐藏的文件输入 -->
        <input
          ref="avatarUploadRef"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleAvatarChange"
        />
      </div>
      <div class="user-right-info w-[555px]">
        <!-- 用户名 + 编辑按钮 -->
        <div class="flex items-center gap-2">
          <div class="text-2xl font-bold user-name">{{ userInfo?.username || '未设置用户名' }}</div>
          <el-icon
            class="text-gray-400 cursor-pointer hover:text-[--el-color-primary] transition-colors"
            @click="openUsernameEdit"
          >
            <Edit />
          </el-icon>
        </div>
        <div class="user-uid text-sm text-[#666] mt-1">
          uid:&nbsp;{{ userInfo?.id || '未登录' }}
        </div>
        <div class="flex items-center gap-2 my-4">
          <div class="user-gender text-xs text-[#666] px-3 py-1 bg-[var(--color-bg)] rounded-xl">
            {{ genderMap[userInfo?.gender || '2'] || '保密' }}
          </div>
          <!-- 校园认证徽章 -->
          <div
            v-if="schoolCertification"
            class="school-badge flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-full"
          >
            <span class="text-sm">🎓</span>
            <span class="text-xs font-medium text-indigo-600">{{ schoolCertification.name }}</span>
            <!-- <el-icon class="w-3.5 h-3.5 text-green-500"><Select /></el-icon> -->
          </div>
          <!-- 未认证时显示认证入口 -->
          <button
            v-else
            class="flex items-center gap-1.5 px-3 py-1 text-xs text-gray-500 transition-all duration-200 border border-gray-200 rounded-full hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50"
            @click="openSchoolDialog"
          >
            <SchoolIcon class="w-3.5 h-3.5" />
            <span>校园认证</span>
          </button>
        </div>
        <div class="flex gap-5 user-interactions">
          <!-- 关注 -->
          <div class="flex items-center gap-2 text-sm user-follow">
            <div class="follow-num">{{ userInfo?.trendCount || 0 }}</div>
            <p class="text-[#666]">关注</p>
          </div>
          <!-- 粉丝 -->
          <div class="flex items-center gap-2 text-sm user-fans">
            <div class="fans-num">{{ userInfo?.fanCount || 0 }}</div>
            <p class="text-[#666]">粉丝</p>
          </div>
          <!-- 获赞 -->
          <div class="flex items-center gap-2 text-sm user-praise">
            <div class="praise-num">{{ userInfo?.followerCount || 0 }}</div>
            <p class="text-[#666]">获赞</p>
          </div>
          <!-- 私信入口 -->
          <router-link
            to="/message"
            class="flex items-center gap-1.5 px-4 py-1.5 text-sm text-white transition-all duration-200 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full hover:from-indigo-600 hover:to-blue-600 shadow-sm hover:shadow-md"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>私信</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- 内容 -->
    <main>
      <div class="content mt-14">
        <!-- 导航标签 -->
        <nav class="flex justify-center translate-x-[-78px]">
          <div class="flex gap-2 user-tabs">
            <div
              v-for="(tab, index) in tabs"
              :key="index"
              class="px-4 py-2 text-center transition-all rounded-full cursor-pointer tab-item"
              :class="
                activeTab === index ? 'bg-[var(--color-bg)] font-semibold' : 'hover:bg-gray-100'
              "
              @click="activeTab = index"
            >
              {{ tab }}
            </div>
          </div>
        </nav>

        <!-- 笔记列表 -->
        <div v-if="activeTab === 0" class="mt-6 notes-container">
          <div v-if="userNotes.length > 0" class="notes-grid">
            <div v-for="note in userNotes" :key="note.id" class="note-item">
              <fs-book-card
                :detail="{
                  imageHeight: getImageHeight(note),
                  title: note.title,
                  author: note.username || '匿名',
                  url: note.noteCover,
                  avatar: note.avatar || undefined,
                  bgColor: '#f5f5f5',
                  auditStatus: note.auditStatus,
                  noteId: note.id,
                  noteType: note.noteType,
                  videoUrl: parseVideoUrl(note.urls),
                }"
                @click="router.push({ path: '/note', query: { noteId: note.id } })"
              ></fs-book-card>
            </div>
          </div>
          <div v-else class="empty-state text-center py-20 text-[#999]">
            <p>暂无笔记</p>
          </div>
        </div>

        <!-- 收藏列表 -->
        <div v-if="activeTab === 1" class="mt-6 notes-container">
          <div v-if="loading" class="text-center py-20 text-[#999]">
            <p>加载中...</p>
          </div>
          <div v-else-if="collectedNotes.length > 0" class="notes-grid">
            <div v-for="note in collectedNotes" :key="note.id" class="note-item">
              <fs-book-card
                :detail="{
                  imageHeight: getImageHeight(note),
                  title: note.title,
                  author: note.username || '匿名',
                  url: note.noteCover,
                  avatar: note.avatar || undefined,
                  bgColor: '#f5f5f5',
                  noteId: note.id,
                  noteType: note.noteType,
                  videoUrl: parseVideoUrl(note.urls),
                }"
                @click="router.push({ path: '/note', query: { noteId: note.id } })"
              ></fs-book-card>
            </div>
          </div>
          <div v-else class="empty-state text-center py-20 text-[#999]">
            <p>暂无收藏</p>
          </div>
        </div>

        <!-- 点赞列表 -->
        <div v-if="activeTab === 2" class="mt-6 notes-container">
          <div v-if="loading" class="text-center py-20 text-[#999]">
            <p>加载中...</p>
          </div>
          <div v-else-if="likedNotes.length > 0" class="notes-grid">
            <div v-for="note in likedNotes" :key="note.id" class="note-item">
              <fs-book-card
                :detail="{
                  imageHeight: getImageHeight(note),
                  title: note.title,
                  author: note.username || '匿名',
                  url: note.noteCover,
                  avatar: note.avatar || undefined,
                  bgColor: '#f5f5f5',
                  noteId: note.id,
                  noteType: note.noteType,
                  videoUrl: parseVideoUrl(note.urls),
                }"
                @click="router.push({ path: '/note', query: { noteId: note.id } })"
              ></fs-book-card>
            </div>
          </div>
          <div v-else class="empty-state text-center py-20 text-[#999]">
            <p>暂无点赞</p>
          </div>
        </div>
      </div>
    </main>

    <!-- 用户名编辑弹窗 -->
    <el-dialog
      v-model="usernameEditDialogVisible"
      title="修改用户名"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form label-position="top">
        <el-form-item label="新用户名">
          <el-input
            v-model="editingUsername"
            placeholder="请输入 2-20 个字符的用户名"
            maxlength="20"
            show-word-limit
            @keyup.enter="saveUsername"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="usernameEditDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="isSavingUsername" @click="saveUsername">
          保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 校园认证弹窗 -->
    <el-dialog
      v-model="schoolDialogVisible"
      title="校园认证"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="school-dialog-content">
        <!-- 搜索框 -->
        <el-input
          v-model="searchSchoolKeyword"
          placeholder="搜索学校名称..."
          prefix-icon="Search"
          clearable
          class="mb-4"
        />

        <!-- 省份筛选 -->
        <div class="mb-4">
          <div class="mb-2 text-sm text-gray-500">按省份筛选</div>
          <el-select v-model="selectedProvince" placeholder="选择省份" clearable class="w-full">
            <el-option
              v-for="province in provinces"
              :key="province"
              :label="province"
              :value="province"
            />
          </el-select>
        </div>

        <!-- 学校列表 -->
        <div class="overflow-y-auto school-list max-h-60">
          <div v-if="filteredSchools.length === 0" class="py-8 text-center text-gray-400">
            未找到匹配的学校
          </div>
          <div
            v-for="school in filteredSchools"
            :key="school.id"
            class="flex items-center justify-between p-3 mb-2 transition-all duration-200 border border-transparent rounded-lg cursor-pointer school-item bg-gray-50 hover:bg-indigo-50 hover:border-indigo-200"
            :class="{ 'border-indigo-500 bg-indigo-50': schoolCertification?.id === school.id }"
            @click="selectSchool(school)"
          >
            <div>
              <div class="font-medium text-gray-800">{{ school.name }}</div>
              <div class="text-xs text-gray-400">{{ school.province }}</div>
            </div>
            <el-icon v-if="schoolCertification?.id === school.id" class="text-indigo-500">
              <Check />
            </el-icon>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="schoolDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :disabled="!schoolCertification"
          @click="schoolDialogVisible = false"
        >
          确认认证
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
// Grid 布局展示笔记
.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  padding: 0 20px;
}

.note-item {
  break-inside: avoid;
}
</style>
