<script setup lang="ts">
import { ref } from "vue"
defineOptions({ name: 'NoteDetail' })
import commentItem from '@/components/commentItem/commentItem.vue'
import { Close } from '@element-plus/icons-vue'
import { useRouter } from "vue-router"
const isLiked = ref(false)

const handleLikeClick = () => {
  isLiked.value = !isLiked.value
}

const router = useRouter()
const goBack = () => {
  router.replace('/')
}
</script>

<template>
  <div class="note-detail h-screen py-5 bg-gray-100 relative">
    <div class="w-[1200px] h-full bg-white mx-auto rounded-2xl drop-shadow-lg flex overflow-hidden">
      <!-- 图片 -->
      <div class="image-box  w-[700px] ">
        <el-carousel height="100%" :autoplay="false">
          <el-carousel-item>
            <img src="../../assets/images/test-image/旅游.jpg" alt="" class="w-full h-full object-cover">
          </el-carousel-item>
          <el-carousel-item>
            <img src="../../assets/images/test-image/2.jpg" alt="" class="w-full h-full object-cover">
          </el-carousel-item>
        </el-carousel>
      </div>
      <!-- 主体内容 -->
      <div class="content w-[500px] relative">
        <!-- 头部信息 -->
        <div class="user-header flex justify-between w-full p-5 items-center">
          <!-- 用户信息 -->
          <div class="user-box flex items-center gap-5">
            <div class="logo w-12 h-12 rounded-full overflow-hidden">
              <img src="../../assets/images/头像.jpg" alt="">
            </div>
            <div class="username">用户昵称</div>
          </div>
          <!-- 关注 -->
          <div class="follow">
            <el-button type="primary" plain round>关注</el-button>
          </div>
        </div>

        <!-- 标题内容区 -->
        <div class="user-content px-5">
          <div class="title my-2 text-lg font-bold">
            <h3>能在长沙这里上班的应该都是上层精英吧</h3>
          </div>
          <div class="content">
            <p>
              湖南第一高楼长沙国际金融中心，也就是大家熟知的长沙IFS，其主楼高度为452米，副楼高度为315米，主楼共有93层，主要包括写字楼和酒店；
              副楼高度为315米，主楼共有93层，主要包括写字楼和酒店；
              <a href="#" class="tag text-sm text-blue-500 text-base mr-2" v-for="item in 10" :key="item">#长沙</a>
            </p>
          </div>
          <div class="date text-sm text-gray-500 mt-3">昨天 11:00</div>
          <hr class="my-5 ">
        </div>

        <!-- 评论区 -->
        <div class="comment-area px-5">
          <div class="comment-header text-sm text-gray-500">
            共 10 条评论
          </div>
          <!-- 评论列表 -->
          <div class="comment-list mt-5">
            <el-scrollbar max-height="400px">
              <div class="first-comment" v-for="item in 10" :key="item">
                <comment-item></comment-item>
                <div class="secondary-comment ml-14 mt-3">
                  <comment-item :isFirstComment="false"></comment-item>
                </div>
              </div>
            </el-scrollbar>
          </div>


        </div>
        <!-- 底部评论 -->
        <div class="footer absolute bottom-0 right-0 w-full px-3 pt-5 bg-white">
          <!-- 评论框 -->
          <div class="search-container w-[476px] self-center bg-[var(--color-bg)]  rounded-full h-10 leading-10 flex">
            <el-input class="w-full self-center" placeholder="发布评论吧" />
          </div>
          <!-- 功能模块 -->
          <div class="comment-box flex justify-between items-center">
            <!-- 三连 -->
            <div class="section flex gap-3">
              <div class="like flex items-center gap-1 py-3">
                <svg t="1762499939102" class="icon" viewBox="0 0 1024 1024" version="1.1"
                  xmlns="http://www.w3.org/2000/svg" p-id="4574" width="28" height="28" v-if="isLiked"
                  @click="handleLikeClick">
                  <path
                    d="M332.8 249.6c38.4 0 83.2 19.2 108.8 44.8L467.2 320 512 364.8 556.8 320l25.6-25.6c32-32 70.4-44.8 108.8-44.8 19.2 0 38.4 6.4 57.6 12.8 44.8 25.6 70.4 57.6 76.8 108.8 6.4 44.8-6.4 89.6-38.4 121.6L512 774.4 236.8 492.8C204.8 460.8 185.6 416 192 371.2c6.4-44.8 38.4-83.2 76.8-108.8C288 256 313.6 249.6 332.8 249.6L332.8 249.6M332.8 185.6C300.8 185.6 268.8 192 243.2 204.8 108.8 275.2 89.6 441.6 185.6 537.6l281.6 281.6C480 832 499.2 838.4 512 838.4s32-6.4 38.4-19.2l281.6-281.6c96-96 76.8-262.4-57.6-332.8-25.6-12.8-57.6-19.2-89.6-19.2-57.6 0-115.2 25.6-153.6 64L512 275.2 486.4 249.6C448 211.2 390.4 185.6 332.8 185.6L332.8 185.6z"
                    fill="#2c2c2c" p-id="4575"></path>
                </svg>
                <!-- 被选择 -->
                <svg t="1762501400510" class="icon" viewBox="0 0 1024 1024" version="1.1"
                  xmlns="http://www.w3.org/2000/svg" p-id="5257" width="28" height="28" v-else @click="handleLikeClick">
                  <path
                    d="M780.8 204.8c-83.2-44.8-179.2-19.2-243.2 44.8L512 275.2 486.4 249.6c-64-64-166.4-83.2-243.2-44.8C108.8 275.2 89.6 441.6 185.6 537.6l32 32 153.6 153.6 102.4 102.4c25.6 25.6 57.6 25.6 83.2 0l102.4-102.4 153.6-153.6 32-32C934.4 441.6 915.2 275.2 780.8 204.8z"
                    fill="#FF2442" p-id="5258"></path>
                </svg>
                <span class="text-sm ">10</span>
              </div>
              <div class="comment flex items-center gap-1">
                <el-icon size="24px">
                  <ChatRound />
                </el-icon>
                <span class="text-sm ">10</span>
              </div>
              <div class="favorite flex items-center gap-1">
                <el-icon size="24px">
                  <Star />
                </el-icon>
                <span class="text-sm ">10</span>
              </div>
            </div>
            <!-- 发送 -->
            <div class="comment-behavior">
              <el-button type="primary" plain round disabled>发送</el-button>
              <el-button type="primary" plain round>取消</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 关闭按钮 -->
    <div class="absolute top-5 left-10" @click="goBack">
      <el-button :icon="Close" circle size="large" color="rgba(255, 255, 255, 0.5)" />
    </div>
  </div>

</template>

<style lang="scss" scoped>
.image-box {

  :deep(.el-carousel),
  :deep(.el-carousel__container) {
    height: 100%;
  }
}

.follow {
  :deep(.el-button) {
    padding: 0 24px;
    font-size: 16px;
  }
}

.footer {
  @include clear-border;
  border-top: 1px solid $clolor-border;
}
</style>
