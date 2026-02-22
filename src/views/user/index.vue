<script setup lang="ts">
defineOptions({ name: 'UserCenter' })
import { ref, computed, onMounted, watch } from 'vue'
import { useUserStore } from '@/stores/userStore'
import FsBookCard from '@/components/UniCard.vue'
import { getUserTrend, type NoteItem } from '@/api/note/note'
import { Edit } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { uploadImage } from '@/api/upload'
import { updateUserInfo } from '@/api/login/user/user'
import type { UpdateUserParams } from '@/api/login/user/user'
import { useRouter } from 'vue-router'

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

// 当前选中的标签 (0: 笔记, 1: 收藏, 2: 点赞)
const activeTab = ref(0)
const tabs = ['笔记', '收藏', '点赞']

// 用户笔记数据
const userNotes = ref<NoteItem[]>([])
const collectedNotes = ref<NoteItem[]>([])  // 收藏的笔记
const likedNotes = ref<NoteItem[]>([])  // 点赞的笔记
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
  return Math.floor((note.noteCoverHeight * cardWidth) / note.noteCoverWidth)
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
    <div class="user-header flex justify-center gap-10">
      <!-- 头像区域 - 支持点击上传 -->
      <div
        class="user-left-avatar w-[172px] h-[172px] rounded-full overflow-hidden relative cursor-pointer group"
        @click="handleAvatarClick"
      >
        <img
          :src="tempAvatarUrl || userInfo?.avatar || '/src/assets/images/头像.jpg'"
          alt="用户头像"
          class="w-full h-full object-cover"
        >
        <!-- 悬停蒙层 -->
        <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span class="text-white text-4xl" :class="{ 'animate-spin': isUploadingAvatar }">📷</span>
        </div>
        <!-- 隐藏的文件输入 -->
        <input
          ref="avatarUploadRef"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleAvatarChange"
        >
      </div>
      <div class="user-right-info w-[555px]">
        <!-- 用户名 + 编辑按钮 -->
        <div class="flex items-center gap-2">
          <div class="user-name text-2xl font-bold">{{ userInfo?.username || '未设置用户名' }}</div>
          <el-icon
            class="text-gray-400 cursor-pointer hover:text-[--el-color-primary] transition-colors"
            @click="openUsernameEdit"
          >
            <Edit />
          </el-icon>
        </div>
        <div class="user-uid text-sm text-[#666] mt-1">uid:&nbsp;{{ userInfo?.id || '未登录' }}</div>
        <div class="user-gender text-xs text-[#666] my-4 px-3 py-1 bg-[var(--color-bg)] inline-block rounded-xl">
          {{ genderMap[userInfo?.gender || '2'] || '保密' }}
        </div>
        <div class="user-interactions flex gap-5">
          <!-- 关注 -->
          <div class="user-follow text-sm flex items-center gap-2">
            <div class="follow-num">{{ userInfo?.trendCount || 0 }}</div>
            <p class="text-[#666]">关注</p>
          </div>
          <!-- 粉丝 -->
          <div class="user-fans text-sm flex items-center gap-2">
            <div class="fans-num">{{ userInfo?.fanCount || 0 }}</div>
            <p class="text-[#666]">粉丝</p>
          </div>
          <!-- 获赞 -->
          <div class="user-praise text-sm flex items-center gap-2">
            <div class="praise-num">{{ userInfo?.followerCount || 0 }}</div>
            <p class="text-[#666]">获赞</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 内容 -->
    <main>
      <div class="content mt-14">
        <!-- 导航标签 -->
        <nav class="flex justify-center translate-x-[-78px]">
          <div class="user-tabs flex gap-2">
            <div
              v-for="(tab, index) in tabs"
              :key="index"
              class="tab-item px-4 py-2 cursor-pointer text-center transition-all rounded-full"
              :class="activeTab === index ? 'bg-[var(--color-bg)] font-semibold' : 'hover:bg-gray-100'"
              @click="activeTab = index"
            >
              {{ tab }}
            </div>
          </div>
        </nav>

        <!-- 笔记列表 -->
        <div v-if="activeTab === 0" class="notes-container mt-6">
          <div v-if="userNotes.length > 0" class="notes-grid">
            <div
              v-for="note in userNotes"
              :key="note.id"
              class="note-item"
            >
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
        <div v-if="activeTab === 1" class="notes-container mt-6">
          <div v-if="loading" class="text-center py-20 text-[#999]">
            <p>加载中...</p>
          </div>
          <div v-else-if="collectedNotes.length > 0" class="notes-grid">
            <div
              v-for="note in collectedNotes"
              :key="note.id"
              class="note-item"
            >
              <fs-book-card
                :detail="{
                  imageHeight: getImageHeight(note),
                  title: note.title,
                  author: note.username || '匿名',
                  url: note.noteCover,
                  avatar: note.avatar || undefined,
                  bgColor: '#f5f5f5',
                  noteId: note.id,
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
        <div v-if="activeTab === 2" class="notes-container mt-6">
          <div v-if="loading" class="text-center py-20 text-[#999]">
            <p>加载中...</p>
          </div>
          <div v-else-if="likedNotes.length > 0" class="notes-grid">
            <div
              v-for="note in likedNotes"
              :key="note.id"
              class="note-item"
            >
              <fs-book-card
                :detail="{
                  imageHeight: getImageHeight(note),
                  title: note.title,
                  author: note.username || '匿名',
                  url: note.noteCover,
                  avatar: note.avatar || undefined,
                  bgColor: '#f5f5f5',
                  noteId: note.id,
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
