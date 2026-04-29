<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'

defineOptions({ name: 'SearchSuggest' })

interface Props {
  show: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  search: [keyword: string]
}>()

const router = useRouter()

// localStorage key
const STORAGE_KEY = 'search-history'
const MAX_HISTORY = 10

// 历史搜索记录
const historyKeywords = ref<string[]>([])

// 猜你想搜 - 固定推荐词
const suggestedKeywords = ref([
  '春日穿搭',
  '美食探店',
  '旅行攻略',
  '护肤心得',
  '健身打卡',
  '读书笔记',
  '家居好物',
  '摄影技巧',
])

// 加载历史记录
const loadHistory = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      historyKeywords.value = JSON.parse(stored)
    }
  } catch (e) {
    console.error('Failed to load search history:', e)
    historyKeywords.value = []
  }
}

// 保存历史记录
const saveHistory = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historyKeywords.value))
  } catch (e) {
    console.error('Failed to save search history:', e)
  }
}

// 添加搜索记录到历史
const addToHistory = (keyword: string) => {
  const trimmed = keyword.trim()
  if (!trimmed) return

  // 移除已存在的相同关键词
  const index = historyKeywords.value.indexOf(trimmed)
  if (index > -1) {
    historyKeywords.value.splice(index, 1)
  }

  // 添加到开头
  historyKeywords.value.unshift(trimmed)

  // 限制数量
  if (historyKeywords.value.length > MAX_HISTORY) {
    historyKeywords.value = historyKeywords.value.slice(0, MAX_HISTORY)
  }

  saveHistory()
}

// 删除单条历史记录
const removeHistoryItem = (keyword: string, event: Event) => {
  event.stopPropagation()
  const index = historyKeywords.value.indexOf(keyword)
  if (index > -1) {
    historyKeywords.value.splice(index, 1)
    saveHistory()
  }
}

// 清空所有历史记录
const clearAllHistory = (event: Event) => {
  event.stopPropagation()
  historyKeywords.value = []
  saveHistory()
}

// 点击关键词进行搜索
const handleKeywordClick = (keyword: string) => {
  emit('search', keyword)
  emit('close')
}

// 是否显示面板
const isVisible = computed(
  () => props.show && (historyKeywords.value.length > 0 || suggestedKeywords.value.length > 0),
)

// 监听 show 变化，展开时加载历史记录
watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      loadHistory()
    }
  },
)

// 组件挂载时加载历史记录
onMounted(() => {
  loadHistory()
})

// 暴露方法给父组件
defineExpose({
  addToHistory,
})
</script>

<template>
  <Transition name="dropdown">
    <div v-if="isVisible" class="search-suggest-panel">
      <!-- 历史搜索 -->
      <div v-if="historyKeywords.length > 0" class="suggest-section">
        <div class="leading-none section-header">
          <div class="section-title">
            <svg class="history-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="currentColor"
                d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"
              />
              <path
                fill="currentColor"
                d="M686.7 638.6L544.1 535.5V288c0-4.4-3.6-8-8-8h-48c-4.4 0-8 3.6-8 8v275.4c0 2.6 1.2 5 3.3 6.5l165.4 120.6c3.6 2.6 8.6 1.8 11.2-1.7l28.6-39c2.6-3.7 1.8-8.7-1.8-11.2z"
              />
            </svg>
            <span>历史搜索</span>
          </div>
          <div class="clear-btn" @click="clearAllHistory">
            <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="currentColor"
                d="M195.2 195.2a64 64 0 0 1 90.496 0L512 512l226.304-226.304a64 64 0 0 1 90.496 90.496L602.496 602.496 828.8 828.8a64 64 0 0 1-90.496 90.496L512 692.992 285.696 919.296a64 64 0 0 1-90.496-90.496L421.504 602.496 195.2 376.192a64 64 0 0 1 0-90.496z"
              />
            </svg>
            <span>清空</span>
          </div>
        </div>
        <div class="keyword-list">
          <div
            v-for="keyword in historyKeywords"
            :key="keyword"
            class="keyword-item"
            @click="handleKeywordClick(keyword)"
          >
            <svg class="search-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="currentColor"
                d="M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0 0 11.6 0l43.6-43.5a8.2 8.2 0 0 0 0-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z"
              />
            </svg>
            <span class="keyword-text">{{ keyword }}</span>
            <div class="delete-icon" @click="removeHistoryItem(keyword, $event)">
              <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                <path
                  fill="currentColor"
                  d="M764.288 214.592 512 466.88 259.712 214.592a31.936 31.936 0 0 0-45.12 45.12L466.752 512 214.528 764.224a31.936 31.936 0 1 0 45.12 45.184L512 557.184l252.288 252.288a31.936 31.936 0 0 0 45.12-45.12L557.12 512.064l252.288-252.352a31.936 31.936 0 1 0-45.12-45.184z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- 猜你想搜 -->
      <div v-if="suggestedKeywords.length > 0" class="suggest-section">
        <div class="leading-none section-header">
          <div class="section-title">
            <svg class="fire-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="currentColor"
                d="M534.5 64.5c-19.3 0-36.4 12.4-42.6 30.7l-52.8 159.4-106.3-53.1c-17.3-8.7-38.1-4.9-51.5 9.3-13.4 14.2-15.3 35.5-4.7 52.1l93.1 146.2-148.1 74c-16.7 8.4-24.7 27.7-19.2 45.7 5.5 18 22.4 29.7 41.1 28.5l166.5-10.2 10.2 166.5c1.2 18.7 16.1 33.6 34.8 34.8 0.6 0 1.2 0.1 1.8 0.1 17.8 0 33.3-12.5 37.4-30.3l35.3-148.6 148.6 35.3c17.8 4.2 36.1-5.3 42.8-22.3 6.7-17-2.2-36.3-18.3-44.9l-145.6-77.5 77.5-145.6c8.6-16.2 5.1-36.4-8.4-48.9-13.5-12.5-33.9-13.8-49-3.3l-134.8 95-95-134.8c-7.8-11.1-20.5-17.7-34-17.7z"
              />
              <path
                fill="currentColor"
                d="M896 448c0-235.6-191.2-416-416-416S64 212.4 64 448c0 126.4 55.6 240 143.2 320h545.6c87.6-80 143.2-193.6 143.2-320z m-416 368c-158.8 0-288-129.2-288-288s129.2-288 288-288 288 129.2 288 288-129.2 288-288 288z"
              />
            </svg>
            <span>猜你想搜</span>
          </div>
        </div>
        <div class="keyword-list">
          <div
            v-for="keyword in suggestedKeywords"
            :key="keyword"
            class="keyword-item"
            @click="handleKeywordClick(keyword)"
          >
            <svg class="search-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="currentColor"
                d="M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0 0 11.6 0l43.6-43.5a8.2 8.2 0 0 0 0-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z"
              />
            </svg>
            <span class="keyword-text">{{ keyword }}</span>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style lang="scss" scoped>
.search-suggest-panel {
  position: absolute;
  top: 50px;
  left: 0;
  width: 100%;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 12px 0;
  z-index: 100;
  max-height: 400px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #e5e7eb;
    border-radius: 2px;
  }

  &::-webkit-scrollbar-track {
    background-color: transparent;
  }
}

.suggest-section {
  padding: 0 16px;

  &:not(:last-child) {
    margin-bottom: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid #f0f0f0;
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #999;
  font-weight: 500;

  svg {
    width: 14px;
    height: 14px;
  }
}

.clear-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
  cursor: pointer;
  transition: color 0.2s;

  svg {
    width: 12px;
    height: 12px;
  }

  &:hover {
    color: #333;
  }
}

.keyword-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.keyword-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 36px;
  padding: 0 8px;
  cursor: pointer;
  border-radius: 6px;
  transition: background-color 0.2s;
  position: relative;

  &:hover {
    background-color: #f5f7fa;

    .delete-icon {
      opacity: 1;
    }
  }
}

.search-icon {
  width: 14px;
  height: 14px;
  color: #999;
  flex-shrink: 0;
}

.keyword-text {
  flex: 1;
  font-size: 14px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-icon {
  width: 14px;
  height: 14px;
  color: #999;
  opacity: 0;
  transition: opacity 0.2s;
  flex-shrink: 0;

  &:hover {
    color: #666;
  }
}

.history-icon {
  color: #999;
}

.fire-icon {
  color: #ff6b6b;
}

// 下拉动画
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
  transform-origin: top center;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scaleY(0.8) translateY(-10px);
}
</style>
