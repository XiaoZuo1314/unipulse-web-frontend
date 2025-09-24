<script setup lang="ts">
import { ref } from "vue"
defineOptions({ name: 'TagNav' })

// 当前激活的导航项索引，默认为第一个（索引0）
const activeIndex = ref(0)

// 点击导航项时切换激活状态
const handleItemClick = (index: number) => {
  activeIndex.value = index
}
</script>

<template>
  <div class="tag-nav">
    <div class="tag-nav-content h-[72px]">
      <ul class="flex items-center h-full text-[var(--color-secondary)]">
        <li class="px-4 rounded-full h-10 leading-10  text-center cursor-pointer"
          :class="{ 'bg-[var(--color-bg)] text-[var(--color-primary)] font-semibold ': activeIndex === (item - 1) }"
          v-for="item in 4" :key="item" @click="handleItemClick(item - 1)">
          推荐{{ item }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
