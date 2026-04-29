<script setup lang="ts">
defineOptions({ name: 'UniLayout' })
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getNavbarList, type NavbarItem } from '@/api/navbar/navbar'
import { getAllNotes, type NoteItem } from '@/api/note/note'
import type { ICardItem } from '@/api/FsWaterfall/type'
import NavBar from '@/components/NavBar/index.vue'
import Waterfall from '@/components/Waterfall/index.vue'
import FsBookCard from '@/components/UniCard.vue'

const router = useRouter()
const route = useRoute()

// 获取分类数据
const categoriesList = ref<NavbarItem[]>([])
const currentCategoryId = ref<string>('')
const allNotes = ref<NoteItem[]>([])

const getCategories = async () => {
  const res = await getNavbarList()
  categoriesList.value = res.data || []
}

// 获取所有笔记数据
const fetchAllNotes = async () => {
  try {
    const res = await getAllNotes()
    allNotes.value = res.records || []
    console.log('获取笔记数据:', allNotes.value.length)
  } catch (error) {
    console.error('获取笔记失败:', error)
  }
}

// 处理分类点击事件
const handleCategoryClick = (id: string) => {
  currentCategoryId.value = id === 'recommended' ? '' : id
  console.log('点击了分类ID:', id)
}

// 将笔记数据转换为ICardItem格式
// 将笔记数据转换为ICardItem格式
const transformNoteToCardItem = (note: NoteItem): ICardItem => {
  // 解析 urls 字段（可能是 JSON 字符串）
  let videoUrl = note.urls
  if (typeof note.urls === 'string' && note.urls.startsWith('[')) {
    try {
      const urls = JSON.parse(note.urls)
      videoUrl = urls[0] || note.urls
    } catch {
      videoUrl = note.urls
    }
  }

  // 视频笔记默认使用 16:9 比例，图片用 3:4 比例
  const defaultWidth = 300
  const defaultHeight = note.noteType === '1' ? 169 : 400

  return {
    id: note.id,
    url: note.noteCover,
    width: note.noteCoverWidth || defaultWidth,
    height: note.noteCoverHeight || defaultHeight,
    title: note.title,
    author: note.username || '匿名',
    avatar: note.avatar,
    cid: note.cid,
    likeCount: note.likeCount,
    noteType: note.noteType,
    videoUrl: videoUrl,
  }
}

// 根据当前分类筛选笔记
const filteredNotes = ref<ICardItem[]>([])

// 当分类变化时更新过滤后的笔记
const updateFilteredNotes = () => {
  // 只显示已审核通过的笔记 (auditStatus === '1')
  const approvedNotes = allNotes.value.filter((note) => note.auditStatus === '1')

  if (!currentCategoryId.value) {
    // 如果没有选中分类，显示所有已审核通过的笔记
    filteredNotes.value = approvedNotes.map(transformNoteToCardItem)
  } else {
    // 根据分类ID筛选已审核通过的笔记
    filteredNotes.value = approvedNotes
      .filter((note) => note.cid === currentCategoryId.value)
      .map(transformNoteToCardItem)
  }
  console.log('过滤后的笔记数量:', filteredNotes.value.length)
}

// 瀑布流组件相关功能
const colorArr = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399']

// 分页获取数据（用于瀑布流滚动加载）
const getData = (page: number, pageSize: number) => {
  return new Promise<ICardItem[]>((resolve) => {
    setTimeout(() => {
      const start = (page - 1) * pageSize
      const end = start + pageSize
      resolve(filteredNotes.value.slice(start, end))
    }, 300)
  })
}

// 获取容器，用于获取整个盒子宽度
const fContainerRef = ref<HTMLDivElement | null>(null)
// 瀑布流组件引用
const waterfallRef = ref<InstanceType<typeof Waterfall> | null>(null)
// 初始化瀑布流组件列数
const column = ref<number>(5)
// 监听容器宽度变化，动态调整列数
const fContainerObserver = new ResizeObserver((entries) => {
  changeColumn(entries[0].target.clientWidth)
})

const changeColumn = (width: number) => {
  if (width >= 1000) {
    column.value = 5
  } else if (width >= 800) {
    column.value = 4
  } else if (width >= 600) {
    column.value = 3
  } else if (width >= 400) {
    column.value = 2
  } else {
    column.value = 1
  }
}

onMounted(() => {
  if (fContainerRef.value) {
    // 初始化列数
    changeColumn(fContainerRef.value.clientWidth)
    // 开始监听容器大小变化
    fContainerObserver.observe(fContainerRef.value)
  }
  // 获取分类和笔记数据
  getCategories()
  fetchAllNotes()
})

onUnmounted(() => {
  return fContainerRef.value && fContainerObserver.unobserve(fContainerRef.value)
})

// 监听分类变化，更新过滤后的笔记
watch(
  [currentCategoryId, allNotes],
  () => {
    updateFilteredNotes()
  },
  { deep: true },
)

// 监听路由变化，当返回首页时重新加载数据
watch(
  () => route.path,
  (newPath) => {
    if (newPath === '/home') {
      // 重置瀑布流状态
      waterfallRef.value?.reset()
      fetchAllNotes()
    }
  },
)

// 点击卡片跳转到笔记详情
const handleCardClick = (noteId: string) => {
  router.push({ path: '/note', query: { noteId } })
}
</script>

<template>
  <div class="uni-layout">
    <NavBar :categories="categoriesList" @categoryClick="handleCategoryClick"></NavBar>
    <!-- 主页内容展示区 -->
    <main class="main-content">
      <!-- 加载指示器 -->
      <!-- 笔记展示区 -->
      <div class="content" ref="fContainerRef">
        <!-- 空数据状态 -->
        <el-empty
          v-if="waterfallRef?.isEmpty"
          description="暂无数据"
          class="empty-state"
        />
        <!-- 瀑布流组件容器 -->
        <Waterfall
          v-show="!waterfallRef?.isEmpty"
          ref="waterfallRef"
          :key="currentCategoryId"
          :bottom="20"
          :column="column"
          :gap="10"
          :page-size="20"
          :request="getData"
        >
          <!-- 每个卡片 -->
          <template #item="{ item, index, imageHeight }">
            <fs-book-card
              :detail="{
                imageHeight,
                title: item.title,
                author: item.author,
                url: item.url,
                avatar: item.avatar,
                bgColor: colorArr[index % (colorArr.length - 1)],
                noteId: item.id,
                likeCount: item.likeCount,
                noteType: item.noteType,
                videoUrl: item.videoUrl,
              }"
              @click="handleCardClick(String(item.id))"
            ></fs-book-card>
          </template>
        </Waterfall>
      </div>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.uni-layout {
  height: 100vh;
  overflow: hidden;
}

.main-content {
  position: relative;
  width: 100%;
  height: calc(100vh - 72px);
}

.content {
  width: 100%;
  height: 100%;
  padding-bottom: 100px;
  overflow-y: auto;
}

.card-box {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 10px;
}

.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
</style>
