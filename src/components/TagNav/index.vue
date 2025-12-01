<script setup lang="ts">
// import type { Row } from "@/api/Tags/tags";
import { ref } from "vue"
defineOptions({ name: 'TagNav' })

// 定义 props
interface Props {
  categories: categoriesList[]
}
// 定义分类列表项数据类型
interface categoriesList {
  categoryId: number
  categoryName: string
}

const props = withDefaults(defineProps<Props>(), {
  categories: () => []
})

// 当前激活的导航项索引，默认为0
const activeIndex = ref<number>(1)

// 点击导航项时切换激活状态
const handleItemClick = (id: number) => {
  activeIndex.value = id
}

// 定义事件
const emit = defineEmits<{
  categoryClick: [id: number]
}>()

// 点击导航项时触发事件
const handleClick = (id: number) => {
  handleItemClick(id)
  emit('categoryClick', id)
}
</script>

<template>
  <div class="tag-nav">
    <div class="tag-nav-content h-[72px]">
      <ul class="flex items-center h-full text-[var(--color-secondary)]">
        <li class="px-4 rounded-full h-10 leading-10  text-center cursor-pointer"
          :class="{ 'bg-[var(--color-bg)] hover-color font-semibold ': activeIndex === index + 1 }"
          v-for="(item, index) in props.categories" :key="item.categoryId" @click="handleClick(item.categoryId)">
          {{ item.categoryName }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
