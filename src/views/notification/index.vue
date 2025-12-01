<!-- 代码已包含 CSS：使用 TailwindCSS , 安装 TailwindCSS 后方可看到布局样式效果 -->
<script lang="ts" setup>
import { ref } from 'vue'
import TagNav from '@/components/TagNav/index.vue'
import { ChatRound } from '@element-plus/icons-vue'

const isLiked = ref(false)

const handleLikeClick = () => {
  isLiked.value = !isLiked.value
}
</script>

<template>
  <div class="min-h-screen bg-white flex flex-col w-full max-w-[1440px] mx-auto items-center">
    <!-- 导航栏 -->
    <nav class="translate-x-[-338px]">
      <TagNav :categories="[{ categoryId: 1, categoryName: '评论' }, { categoryId: 2, categoryName: '点赞和收藏' }]"></TagNav>
    </nav>
    <!-- Main Content Area -->
    <div class="flex flex-1">
      <!-- Comments Section -->
      <main class="flex-1  ">
        <div class="max-w-3xl mx-auto space-y-8">
          <!-- Comment Item -->
          <div class="bg-gray-50 rounded-xl shadow-sm p-6 relative translate-x-[-40px]">
            <div class="flex items-start space-x-4">
              <div class="flex-shrink-0">
                <div class="w-12 h-12 rounded-full bg-gray-200 overflow-hidden">
                  <img src="https://ai-public.mastergo.com/ai/img_res/d69effe48199824594936fb31f3f7ea9.jpg"
                    alt="Commenter Avatar" class="w-full h-full object-cover" />
                </div>
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2 mb-2">
                  <h4 class="font-semibold text-gray-900">林晓宇</h4>
                  <span class="text-xs px-2 py-1 bg-red-50 text-red-500 rounded-full">作者</span>
                </div>
                <div class="text-sm text-gray-500 pb-2">回复了我的评论&nbsp;&nbsp;2小时前</div>
                <p class="text-[var(--color-primary)] leading-relaxed text-sm">
                  这次旅行真的让我感受到了大自然的魅力！从清晨的第一缕阳光到夜晚星空下的篝火晚会，每一个瞬间都值得珍藏。特别感谢同行的朋友一路相伴，让这段旅程更加难忘。
                </p>
                <div class="quote-info text-xs flex py-2 hover:text-[var(--color-tertiary)] cursor-pointer">
                  长沙真好玩
                </div>
                <div class="flex  space-x-3 mt-2">
                  <div class="like">
                    <svg t="1762499939102" class="icon" viewBox="0 0 1024 1024" version="1.1"
                      xmlns="http://www.w3.org/2000/svg" p-id="4574" width="28" height="28" @click="handleLikeClick"
                      v-if="!isLiked">
                      <path
                        d="M332.8 249.6c38.4 0 83.2 19.2 108.8 44.8L467.2 320 512 364.8 556.8 320l25.6-25.6c32-32 70.4-44.8 108.8-44.8 19.2 0 38.4 6.4 57.6 12.8 44.8 25.6 70.4 57.6 76.8 108.8 6.4 44.8-6.4 89.6-38.4 121.6L512 774.4 236.8 492.8C204.8 460.8 185.6 416 192 371.2c6.4-44.8 38.4-83.2 76.8-108.8C288 256 313.6 249.6 332.8 249.6L332.8 249.6M332.8 185.6C300.8 185.6 268.8 192 243.2 204.8 108.8 275.2 89.6 441.6 185.6 537.6l281.6 281.6C480 832 499.2 838.4 512 838.4s32-6.4 38.4-19.2l281.6-281.6c96-96 76.8-262.4-57.6-332.8-25.6-12.8-57.6-19.2-89.6-19.2-57.6 0-115.2 25.6-153.6 64L512 275.2 486.4 249.6C448 211.2 390.4 185.6 332.8 185.6L332.8 185.6z"
                        fill="#2c2c2c" p-id="4575"></path>
                    </svg>
                    <!-- 被选择 -->
                    <svg t="1762501400510" class="icon" viewBox="0 0 1024 1024" version="1.1"
                      xmlns="http://www.w3.org/2000/svg" p-id="5257" width="28" height="28" v-else
                      @click="handleLikeClick">
                      <path
                        d="M780.8 204.8c-83.2-44.8-179.2-19.2-243.2 44.8L512 275.2 486.4 249.6c-64-64-166.4-83.2-243.2-44.8C108.8 275.2 89.6 441.6 185.6 537.6l32 32 153.6 153.6 102.4 102.4c25.6 25.6 57.6 25.6 83.2 0l102.4-102.4 153.6-153.6 32-32C934.4 441.6 915.2 275.2 780.8 204.8z"
                        fill="#FF2442" p-id="5258"></path>
                    </svg>
                  </div>
                  <div class="reply">
                    <el-button :icon="ChatRound" round>回复</el-button>
                  </div>
                </div>
              </div>
            </div>
            <button class="absolute top-6 right-6 text-gray-400 hover:text-red-500 transition-colors">
              <i class="fas fa-ellipsis-h"></i>
            </button>
          </div>

        </div>
      </main>
    </div>
  </div>
</template>



<style lang="scss" scoped>
main {
  .quote-info::before {
    content: '';
    display: inline-block;
    border-radius: 8px;
    margin-right: 6px;
    width: 4px;
    height: 17px;
    background: rgb(0, 0, 0, 0.2);
    align-items: center;
  }
}
</style>
