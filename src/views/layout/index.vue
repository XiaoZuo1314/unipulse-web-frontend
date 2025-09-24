<script setup lang="ts">
defineOptions({ name: 'UniLayout' })
import { ref, onMounted, onUnmounted } from 'vue'
import TagNav from '@/views/layout/TagNav/index.vue'
import FsWaterfall from '@/views/layout/Waterfall/index.vue'
import FsBookCard from '@/views/layout/Waterfall/components/UniCard.vue'
import data from '@/config/data.json'
import data2 from '@/config/data2.json'
import type { ICardItem } from "@/api/FsWaterfall/type";
const colorArr = ["#409eff", "#67c23a", "#e6a23c", "#f56c6c", "#909399"];
const list1: ICardItem[] = data.data.items.map((i) => ({
  id: i.id,
  url: i.note_card.cover.url_default,
  width: i.note_card.cover.width,
  height: i.note_card.cover.height,
  title: i.note_card.display_title,
  author: i.note_card.user.nickname,
}));
const list2: ICardItem[] = data2.data.items.map((i) => ({
  id: i.id,
  url: i.note_card.cover.url_default,
  width: i.note_card.cover.width,
  height: i.note_card.cover.height,
  title: i.note_card.display_title,
  author: i.note_card.user.nickname,
}));

const list = [...list1, ...list2];

const getData = (page: number, pageSize: number) => {
  return new Promise<ICardItem[]>((resolve) => {
    setTimeout(() => {
      resolve(list.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize));
    }, 1000);
  });
};

const fContainerRef = ref<HTMLDivElement | null>(null);
const column = ref(4);
const fContainerObserver = new ResizeObserver((entries) => {
  changeColumn(entries[0].target.clientWidth);
});


const changeColumn = (width: number) => {
  if (width >= 1000) {
    column.value = 5;
  } else if (width >= 800) {
    column.value = 4;
  } else if (width >= 600) {
    column.value = 3;
  } else if (width >= 400) {
    column.value = 2;
  } else {
    column.value = 1;
  }
};

onMounted(() => {
  if (fContainerRef.value) {
    // 初始化列数
    changeColumn(fContainerRef.value.clientWidth);
    // 开始监听容器大小变化
    fContainerObserver.observe(fContainerRef.value);
  }
});

onUnmounted(() => {
  return fContainerRef.value && fContainerObserver.unobserve(fContainerRef.value);
});
</script>

<template>
  <div class="uni-layout">
    <TagNav></TagNav>
    <main>
      <!-- 笔记展示区 -->
      <div class="content" ref="fContainerRef">
        <!-- 瀑布流组件容器 -->
        <fs-waterfall :bottom="20" :column="column" :gap="10" :page-size="20" :request="getData">
          <!-- 每个卡片 -->
          <template #item="{ item, index, imageHeight }">
            <fs-book-card :detail="{
              imageHeight,
              title: item.title,
              author: item.author,
              bgColor: colorArr[index % (colorArr.length - 1)],
            }"></fs-book-card>
          </template>
        </fs-waterfall>
      </div>
    </main>

  </div>
</template>

<style lang="scss" scoped>
.uni-layout {
  height: 100vh;
  overflow: hidden;
}

.content {
  width: 100%;
  /* 减去TagNav的高度 */
  height: calc(100vh - 72px);
  padding-bottom: 100px;
  /* 只在content内部滚动 */
  overflow-y: auto;
}

.card-box {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 10px;
}
</style>
