<script setup lang="ts">
defineOptions({ name: 'SearchResult' })
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { searchNotes, type NoteItem } from '@/api/note/note'
import type { ICardItem } from '@/api/FsWaterfall/type'
import Waterfall from '@/components/Waterfall/index.vue'
import FsBookCard from '@/components/UniCard.vue'

const router = useRouter()
const route = useRoute()

// 搜索关键词
const keyword = computed(() => (route.query.keyword as string) || '')
// 搜索结果
const searchResults = ref<NoteItem[]>([])
// 总数
const total = ref(0)
// 是否正在加载
const loading = ref(false)

// 瀑布流组件相关功能
const colorArr = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399']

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

// 过滤后的笔记数据（只显示已审核通过的）
const filteredNotes = computed(() => {
  return searchResults.value.filter((note) => note.auditStatus === '1').map(transformNoteToCardItem)
})

// 分页获取数据（用于瀑布流滚动加载）
const getData = (page: number, pageSize: number) => {
  return new Promise<ICardItem[]>((resolve) => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    resolve(filteredNotes.value.slice(start, end))
  })
}

// 获取搜索结果
const fetchSearchResults = async () => {
  if (!keyword.value) {
    searchResults.value = []
    total.value = 0
    return
  }

  loading.value = true
  try {
    const res = await searchNotes(keyword.value, 1, 100)
    searchResults.value = res.records || []
    total.value = res.total || 0
    console.log('搜索结果:', searchResults.value.length, '总计:', total.value)
  } catch (error) {
    console.error('搜索失败:', error)
    searchResults.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 获取容器，用于获取整个盒子宽度
const fContainerRef = ref<HTMLDivElement | null>(null)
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
  // 获取搜索结果
  fetchSearchResults()
})

onUnmounted(() => {
  return fContainerRef.value && fContainerObserver.unobserve(fContainerRef.value)
})

// 监听关键词变化，重新搜索
watch(
  () => route.query.keyword,
  () => {
    fetchSearchResults()
  }
)

// 点击卡片跳转到笔记详情
const handleCardClick = (noteId: string) => {
  router.push({ path: '/note', query: { noteId } })
}
</script>

<template>
  <div class="search-result">
    <!-- 搜索结果头部 -->
    <div class="search-header">
      <div class="header-content">
        <h2 class="search-title">
          <span>"{{ keyword }}"</span> 的搜索结果
          <span v-if="!loading" class="result-count">共 {{ total }} 条</span>
        </h2>
      </div>
    </div>

    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading" :size="32">
          <Loading />
        </el-icon>
        <p>搜索中...</p>
      </div>

      <!-- 无结果提示 -->
      <div v-else-if="!keyword" class="empty-container">
        <el-empty description="请输入搜索关键词" />
      </div>

      <div v-else-if="filteredNotes.length === 0" class="empty-container">
        <el-empty description="没有找到相关笔记" />
      </div>

      <!-- 瀑布流展示 -->
      <div v-else class="content" ref="fContainerRef">
        <Waterfall
          :key="keyword"
          :bottom="20"
          :column="column"
          :gap="10"
          :page-size="20"
          :request="getData"
        >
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
            />
          </template>
        </Waterfall>
      </div>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.search-result {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.search-header {
  background: #fff;
  border-bottom: 1px solid var(--color-border);
  padding: 16px 0;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.search-title {
  font-size: 18px;
  font-weight: 500;
  color: var(--color-text);

  span:first-child {
    color: #409eff;
  }
}

.result-count {
  margin-left: 8px;
  font-size: 14px;
  color: var(--color-secondary);
  font-weight: normal;
}

.main-content {
  flex: 1;
  overflow: hidden;
}

.content {
  width: 100%;
  height: 100%;
  padding: 20px;
  padding-bottom: 100px;
  overflow-y: auto;
  max-width: 1400px;
  margin: 0 auto;
}

.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--color-secondary);
}

.loading-container p {
  margin-top: 12px;
  font-size: 14px;
}
</style>
