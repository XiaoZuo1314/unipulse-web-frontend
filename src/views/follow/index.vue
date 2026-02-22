<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { getNavbarList } from '@/api/navbar/navbar';
import type { NavbarItem } from '@/api/navbar/navbar';
import NavBar from '@/components/NavBar/index.vue';
// import data from '@/config/data.json'
// import data2 from '@/config/data2.json'
// import type { ICardItem } from "@/api/FsWaterfall/type";

// 导航栏数据
const categoriesList = ref<NavbarItem[]>([]);
const getCategorys = async () => {
  const res = await getNavbarList()
  categoriesList.value = res.data || []
}

onMounted(() => {
  getCategorys()
})

// 过滤出pid为"0"的导航栏（顶级导航）
const filteredCategories = computed(() => {
  return categoriesList.value.filter(item => item.pid === '0')
})

// 瀑布流布局数据
// const list1: ICardItem[] = data.data.items.map((i) => ({
//   id: i.id,
//   url: i.note_card.cover.url_default,
//   width: i.note_card.cover.width,
//   height: i.note_card.cover.height,
//   title: i.note_card.display_title,
//   author: i.note_card.user.nickname,
// }));
// const list2: ICardItem[] = data2.data.items.map((i) => ({
//   id: i.id,
//   url: i.note_card.cover.url_default,
//   width: i.note_card.cover.width,
//   height: i.note_card.cover.height,
//   title: i.note_card.display_title,
//   author: i.note_card.user.nickname,
// }));

// const list = [...list1, ...list2];

// // 分页获取数据
// const getData = (page: number, pageSize: number) => {
//   return new Promise<ICardItem[]>((resolve) => {
//     setTimeout(() => {
//       resolve(list.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize));
//     }, 1000);
//   });
// };
// // 获取瀑布流布局容器
// const fContainerRef = ref<HTMLDivElement | null>(null);
// // 初始化列数
// const column = ref(4);
</script>

<template>
  <div class="follow-index">
    <NavBar :categories="filteredCategories"></NavBar>
    <!-- 笔记内容展示 -->
    <main>
      <div class="content"></div>
    </main>
  </div>
</template>

<style lang="scss" scoped></style>
