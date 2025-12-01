<script setup lang="ts">
import TagNav from '@/components/TagNav/index.vue'
</script>

<template>
  <div class="pt-10">
    <!-- 用户信息头 -->
    <div class="user-header flex justify-center gap-10">
      <div class="user-left-avatar w-[172px] h-[172px] rounded-full overflow-hidden">
        <img src="../../assets/images/头像.jpg" alt="" class="w-full h-full">
      </div>
      <div class="user-right-info w-[555px]">
        <div class="user-name text-2xl font-bold">{{ '不想起名字' }}</div>
        <div class="user-uid text-sm text-[#666] mt-1">uid:&nbsp;{{ '123456789012345678' }}</div>
        <div class="user-gender text-xs text-[#666] my-4 px-3 py-1 bg-[var(--color-bg)] inline-block rounded-xl">男
        </div>
        <div class="user-interactions flex gap-5">
          <!-- 关注 -->
          <div class="user-follow text-sm flex items-center gap-2">
            <div class="follow-num">119</div>
            <p class="text-[#666]">关注</p>
          </div>
          <!-- 粉丝 -->
          <div class="user-fans text-sm flex items-center gap-2">
            <div class="fans-num">200</div>
            <p class="text-[#666]">关注</p>
          </div>
          <!--获赞与收藏 -->
          <div class="user-praise text-sm flex items-center gap-2">
            <div class="praise-num">19</div>
            <p class="text-[#666]">获赞</p>
          </div>
        </div>
      </div>
    </div>
    <!-- 内容 -->
    <main>
      <div class="content mt-14">
        <nav class="flex justify-center translate-x-[-78px]">
          <TagNav
            :categories="[{ categoryId: 1, categoryName: '笔记' }, { categoryId: 2, categoryName: '收藏' }, { categoryId: 3, categoryName: '点赞' }]">
          </TagNav>
        </nav>
      </div>
    </main>
  </div>
</template>

<style lang="scss" scoped></style>
