<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps({
  isFirstComment: {
    type: Boolean,
    default: true
  }
})

const isLiked = ref(false)

const handleLikeClick = () => {
  isLiked.value = !isLiked.value
}
</script>

<template>
  <div class="comment-item flex items-start gap-3 mb-3">
    <!-- 头像 -->
    <div class="logo w-12 h-12 rounded-full overflow-hidden " v-if="props.isFirstComment">
      <img src="../../assets/images/头像.jpg" alt="">
    </div>
    <!-- 二级评论头像 -->
    <div class="logo w-6 h-6 rounded-full overflow-hidden " v-else>
      <img src="../../assets/images/头像.jpg" alt="">
    </div>

    <div class="user-info">
      <div class="username text-sm text-gray-400">用户昵称 <span
          class="author rounded-full px-1.5 py-0.5 text-[10px] bg-blue-50">作者</span>
      </div>
      <div class="comment text-sm text-[#333333] mt-1">用户在这里评论</div>
      <div class="comment-date text-xs text-gray-500 mt-3">昨天 11:00</div>
      <div class="section flex items-center gap-3 mt-2">
        <div class="like flex items-center gap-1">
          <svg t="1762499939102" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg"
            p-id="4574" width="20" height="20" v-if="!isLiked" @click="handleLikeClick">
            <path
              d="M332.8 249.6c38.4 0 83.2 19.2 108.8 44.8L467.2 320 512 364.8 556.8 320l25.6-25.6c32-32 70.4-44.8 108.8-44.8 19.2 0 38.4 6.4 57.6 12.8 44.8 25.6 70.4 57.6 76.8 108.8 6.4 44.8-6.4 89.6-38.4 121.6L512 774.4 236.8 492.8C204.8 460.8 185.6 416 192 371.2c6.4-44.8 38.4-83.2 76.8-108.8C288 256 313.6 249.6 332.8 249.6L332.8 249.6M332.8 185.6C300.8 185.6 268.8 192 243.2 204.8 108.8 275.2 89.6 441.6 185.6 537.6l281.6 281.6C480 832 499.2 838.4 512 838.4s32-6.4 38.4-19.2l281.6-281.6c96-96 76.8-262.4-57.6-332.8-25.6-12.8-57.6-19.2-89.6-19.2-57.6 0-115.2 25.6-153.6 64L512 275.2 486.4 249.6C448 211.2 390.4 185.6 332.8 185.6L332.8 185.6z"
              fill="#2c2c2c" p-id="4575"></path>
          </svg>
          <!-- 被选择 -->
          <svg t="1762501400510" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg"
            p-id="5257" width="20" height="20" v-else @click="handleLikeClick">
            <path
              d="M780.8 204.8c-83.2-44.8-179.2-19.2-243.2 44.8L512 275.2 486.4 249.6c-64-64-166.4-83.2-243.2-44.8C108.8 275.2 89.6 441.6 185.6 537.6l32 32 153.6 153.6 102.4 102.4c25.6 25.6 57.6 25.6 83.2 0l102.4-102.4 153.6-153.6 32-32C934.4 441.6 915.2 275.2 780.8 204.8z"
              fill="#FF2442" p-id="5258"></path>
          </svg>
          <span class="text-xs text-gray-500">10</span>
        </div>
        <div class="comment flex items-center gap-1">
          <el-icon>
            <ChatRound />
          </el-icon>
          <span class="text-xs text-gray-500">10</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
