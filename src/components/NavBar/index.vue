<script setup lang="ts">
import { ref, watch, computed } from "vue"
defineOptions({ name: 'NavBar' })

// 定义 props
interface Props {
  categories: NavbarItem[]
}
// 定义分类列表项数据类型
interface NavbarItem {
  id: string
  title: string
  status?: string
}

const props = withDefaults(defineProps<Props>(), {
  categories: () => []
})

// 过滤出启用的导航项（status 为 "0" 或未设置）
const enabledCategories = computed(() => {
  return props.categories.filter(item => item.status === '0' || item.status === undefined)
})

// 添加"推荐"选项到分类列表的开头
const displayCategories = computed(() => {
  return [
    { id: 'recommended', title: '推荐', status: '0' },
    ...enabledCategories.value
  ]
})

// 当前激活的导航项索引，默认为1
const activeIndex = ref<string>('')

// 监听categories变化，默认选中"推荐"项
watch(() => displayCategories.value, (newCategories) => {
  if (newCategories && newCategories.length > 0 && !activeIndex.value) {
    activeIndex.value = newCategories[0].id
  }
}, { immediate: true })

// 点击导航项时切换激活状态
const handleItemClick = (id: string) => {
  activeIndex.value = id
}

// 定义事件
const emit = defineEmits<{
  categoryClick: [id: string]
}>()

// 点击导航项时触发事件
const handleClick = (id: string) => {
  handleItemClick(id)
  emit('categoryClick', id)
}
</script>

<template>
  <div class="tag-nav">
    <div class="tag-nav-content h-[72px]">
      <ul class="flex items-center h-full text-[var(--color-secondary)]">
        <li class="px-4 rounded-full h-10 leading-10  text-center cursor-pointer"
          :class="{ 'bg-[var(--color-bg)] hover-color font-semibold ': activeIndex === item.id }"
          v-for="item in displayCategories" :key="item.id" @click="handleClick(item.id)">
          {{ item.title }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
