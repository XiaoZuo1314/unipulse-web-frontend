<script setup lang="ts">
defineOptions({ name: 'WaterfallCom' })
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { ElSkeleton, ElSkeletonItem } from 'element-plus'
import type { IWaterFallProps, ICardItem, IBookCardPos } from '@/api/FsWaterfall/type'
import { throttle, debounce } from 'lodash'

const props = defineProps<IWaterFallProps>()

defineSlots<{
  item(props: { item: ICardItem; imageHeight: number; index: number }): any
}>()
// 获取瀑布流容器
const containerRef = ref<HTMLDivElement | null>(null)
// 获取容器里的列表
const listRef = ref<HTMLDivElement | null>(null)

const resizeObserver = new ResizeObserver(() => {
  handleResize()
})

const state = reactive({
  isFinish: false, // 判断是否没有数据，后续用于不再发送请求
  loading: false, // 请求中的提示
  page: 1, // 当前请求的页码
  cardWidth: 0, // 卡片的宽度
  cardList: [] as ICardItem[], // 存储api返回的卡片数据
  cardPos: [] as IBookCardPos[], // 卡片摆放位置信息
  columnHeight: new Array(props.column).fill(0) as number[], // 存储每列的高度，进行初始化操作
  preLen: 0, // 上一次的卡片列表长度，用于计算当前卡片的索引
})

const minColumn = computed(() => {
  let minIndex = -1,
    minHeight = Infinity
  state.columnHeight.forEach((item, index) => {
    if (item < minHeight) {
      minHeight = item
      minIndex = index
    }
  })
  return {
    minIndex,
    minHeight,
  }
})

// 骨架卡片数量（3行填满屏幕）
const skeletonCount = computed(() => props.column * 3)

watch(
  () => props.column,
  () => {
    handleResize()
  },
)

const getCardList = async (page: number, pageSize: number) => {
  if (state.isFinish) return
  state.loading = true
  const list = await props.request(page, pageSize)
  state.page++
  if (!list.length) {
    state.isFinish = true
    state.loading = false
    return
  }
  state.cardList = [...state.cardList, ...list]
  computedCardPos(list)
  state.loading = false
}

// 重置瀑布流状态并重新加载
const reset = () => {
  state.isFinish = false
  state.loading = false
  state.page = 1
  state.cardList = []
  state.cardPos = []
  state.columnHeight = new Array(props.column).fill(0)
  state.preLen = 0
  // 重新加载数据
  getCardList(state.page, props.pageSize)
}

// 暴露给父组件
defineExpose({
  isEmpty: computed(() => state.isFinish && state.cardList.length === 0),
  reset,
})

const computedCardPos = async (list: ICardItem[]) => {
  computedImageHeight(list)
  await nextTick()
  computedRealDomPos(list)
}

const computedImageHeight = (list: ICardItem[]) => {
  list.forEach((item) => {
    const imageHeight = Math.floor((item.height * state.cardWidth) / item.width)
    state.cardPos.push({
      width: state.cardWidth,
      imageHeight: imageHeight,
      cardHeight: 0,
      x: 0,
      y: 0,
    })
  })
}

const computedRealDomPos = (list: ICardItem[]) => {
  const children = listRef.value!.children
  list.forEach((_, index) => {
    const nextIndex = state.preLen + index
    const cardHeight = children[nextIndex].getBoundingClientRect().height
    if (index < props.column && state.cardList.length <= props.pageSize) {
      state.cardPos[nextIndex] = {
        ...state.cardPos[nextIndex],
        cardHeight: cardHeight,
        x: nextIndex % props.column !== 0 ? nextIndex * (state.cardWidth + props.gap) : 0,
        y: 0,
      }
      state.columnHeight[nextIndex] = cardHeight + props.gap
    } else {
      const { minIndex, minHeight } = minColumn.value
      state.cardPos[nextIndex] = {
        ...state.cardPos[nextIndex],
        cardHeight: cardHeight,
        x: minIndex ? minIndex * (state.cardWidth + props.gap) : 0,
        y: minHeight,
      }
      state.columnHeight[minIndex] += cardHeight + props.gap
    }
  })
  state.preLen = state.cardPos.length
}

const init = () => {
  if (containerRef.value) {
    const containerWidth = containerRef.value.clientWidth
    state.cardWidth = (containerWidth - props.gap * (props.column - 1)) / props.column
    getCardList(state.page, props.pageSize)
    resizeObserver.observe(containerRef.value)
  }
}
onMounted(() => {
  init()
})

// 使用Lodash的debounce函数处理窗口大小变化，300ms延迟执行
const handleResize = debounce(() => {
  const containerWidth = containerRef.value!.clientWidth
  state.cardWidth = (containerWidth - props.gap * (props.column - 1)) / props.column
  state.columnHeight = new Array(props.column).fill(0)
  state.cardPos = []
  state.preLen = 0
  computedCardPos(state.cardList)
}, 300)

// 使用Lodash的throttle函数，每16ms最多执行一次（约60fps）
const handleScroll = throttle(
  () => {
    // 确保容器存在
    if (!containerRef.value) return
    // 使用解构赋值获取滚动相关属性
    const { scrollTop, clientHeight, scrollHeight } = containerRef.value
    // 计算距离底部的距离
    const distanceToBottom = scrollHeight - clientHeight - scrollTop
    // 当距离底部小于等于设定值且当前未在加载时，触发加载
    if (distanceToBottom <= props.bottom && !state.loading) {
      getCardList(state.page, props.pageSize)
    }
  },
  16,
  {
    // 立即执行第一次调用
    leading: true,
    // 在延迟结束后执行最后一次调用
    trailing: true,
  },
)

// 卸载取消监听
onUnmounted(() => {
  return containerRef.value && resizeObserver.unobserve(containerRef.value)
})
</script>

<template>
  <!-- 瀑布流容器 -->
  <div class="waterfall-container" ref="containerRef" @scroll="handleScroll">
    <!-- 瀑布流列表 -->
    <div class="waterfall-list" ref="listRef">
      <!-- 骨架屏网格 - 初始加载时显示 -->
      <el-skeleton
        v-if="state.loading && state.cardList.length === 0"
        animated
      >
        <template #template>
          <div class="skeleton-grid">
            <div
              v-for="i in skeletonCount"
              :key="'skeleton-' + i"
              class="skeleton-card"
              :style="{ width: `${state.cardWidth}px` }"
            >
              <!-- 图片占位 -->
              <el-skeleton-item variant="image" class="skeleton-image" />
              <!-- 内容区域 -->
              <div class="skeleton-content">
                <el-skeleton-item variant="text" style="width: 90%" />
                <el-skeleton-item variant="text" style="width: 60%" />
                <div class="skeleton-footer">
                  <el-skeleton-item variant="circle" style="width: 20px; height: 20px" />
                  <el-skeleton-item variant="text" style="width: 40%" />
                </div>
              </div>
            </div>
          </div>
        </template>
      </el-skeleton>
      <!-- 瀑布流卡片 -->
      <div
        class="waterfall-item"
        v-for="(item, index) in state.cardList"
        :key="item.id"
        :style="{
          width: `${state.cardWidth}px`,
          transform: `translate3d(${state.cardPos[index]?.x}px, ${state.cardPos[index]?.y}px, 0)`,
        }"
      >
        <slot
          name="item"
          :item="item"
          :index="index"
          :imageHeight="state.cardPos[index].imageHeight"
        ></slot>
      </div>
      <!-- 加载中 -->
      <!-- <div class="loading" v-if="state.loading && !state.isFinish"
        :style="{ top: Math.max(...state.columnHeight) + 'px' }">
        <el-icon class="is-loading" size="16">
          <Loading />
        </el-icon>
        <span class="loading-text">加载中...</span>
      </div> -->

      <!-- 列表结束标识 -->
      <div
        v-if="state.isFinish && state.cardList.length > 0"
        class="the-end"
        :style="{ top: Math.max(...state.columnHeight) + 20 + 'px' }"
      >
        - THE END -
      </div>
    </div>
  </div>
</template>

<style lang="scss">
:deep(.el-upload--picture-card) {
  margin: 0;
}

:deep(.el-upload-list--picture-card) {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  margin: 0 8px 0 0;
}
</style>

<style lang="scss" scoped>
.waterfall {
  &-container {
    width: 100%;
    height: 100%;
    position: relative;
    overflow-y: scroll; // 注意需要提前设置展示滚动条，如果等数据展示再出现滚动造成计算偏差
    overflow-x: hidden;

    /* 隐藏滚动条 - Firefox */
    scrollbar-width: none;
    /* 隐藏滚动条 - IE and Edge */
    -ms-overflow-style: none;

    /* 隐藏滚动条 - Chrome, Safari, Opera */
    &::-webkit-scrollbar {
      display: none;
    }
  }

  &-list {
    width: 100%;
    position: relative;

    .loading {
      position: absolute;
      left: 50%;
      top: 10px;
      transform: translateX(-50%);
      width: 100%;
      text-align: center;
      color: #666;
      font-size: 14px;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;

      .loading-text {
        color: #1890ff;
        font-weight: 500;
      }

      .is-loading {
        animation: rotating 2s linear infinite;
      }

      @keyframes rotating {
        from {
          transform: rotate(0deg);
        }

        to {
          transform: rotate(360deg);
        }
      }

      &.finished {
        .finished-text {
          color: #52c41a;
          font-weight: 500;
        }
      }
    }
  }

  &-item {
    position: absolute;
    left: 0;
    top: 0;
    box-sizing: border-box;
    // transition: all 0.2s;
  }
}

// 骨架屏样式
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(v-bind('props.column'), 1fr);
  gap: v-bind('props.gap + "px"');
  padding: 0 4px;
}

.skeleton-card {
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  box-sizing: border-box;
}

.skeleton-image {
  width: 100%;
  height: 200px;
}

.skeleton-content {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-footer {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}

// 列表结束标识
.the-end {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  padding: 24px 0;
  font-size: 14px;
  color: #d1d5db;
  text-align: center;
  letter-spacing: 2px;
}
</style>
