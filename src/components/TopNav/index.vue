<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import SelectBox from './select.vue'

defineOptions({ name: 'TopNav' })

const dataSource = [
  {
    value: '选项1',
  },
  {
    value: '选项2',
  },
  {
    value: '选项3',
  },
]
const value = ref('')
const router = useRouter()
const userStore = useUserStore()
const showMenu = ref(false)
</script>

<template>
  <!-- 顶部导航栏组件 -->
  <div class="top-nav">
    <header class="flex justify-between h-[72px] leading-[72px]">
      <div class="flex logo">
        <a href="#" class="self-center w-16">
          <img src="../../assets/images/logo2.png" alt="" />
        </a>
        <p class="text-[#6DC1F9] cursor-pointer">知校</p>
      </div>

      <!-- 搜索框组件 -->
      <div
        class="search-container w-[533px] self-center bg-[var(--color-bg)] pl-3 pr-3 rounded-full h-10 leading-10 flex ml-8"
      >
        <el-autocomplete
          v-model="value"
          class="self-center w-full"
          :fetch-suggestions="
            (queryString: string, cb: (results: any[]) => void) =>
              cb(dataSource.filter((item) => item.value.includes(queryString)))
          "
          :trigger-on-focus="false"
          placeholder="请输入搜索内容"
          clearable
        >
        </el-autocomplete>
        <div class="flex items-center justify-center w-10 h-10 cursor-pointer input-button">
          <el-icon :size="20">
            <Search />
          </el-icon>
        </div>
      </div>

      <!-- 右菜单 -->
      <div class="right-menu flex text-[var(--color-secondary)] cursor-pointer">
        <div
          class="login hover:bg-[var(--color-bg)] rounded-full h-10 leading-10 self-center px-4"
          @click="router.push('/login')"
          v-if="!userStore.isAuthenticated"
        >
          <span>登录</span>
        </div>
        <div
          v-else
          class="relative flex items-center justify-center group"
          @mouseenter="showMenu = true"
          @mouseleave="showMenu = false"
        >
          <div
            class="cursor-pointer avatar-container group-hover:scale-[2] group-hover:translate-x-[-36px] group-hover:translate-y-[20px] transition-transform duration-300"
          >
            <img
              :src="userStore.userInfo?.avatar || '../../assets/images/头像.jpg'"
              alt=""
              class="avatar-img"
            />
          </div>
          <SelectBox
            v-show="showMenu"
            class="absolute top-[65px] right-1/2 translate-x-[105px] z-50"
          />
        </div>
        <div
          class="creator-center hover:bg-[var(--color-bg)] rounded-full h-10 leading-10 self-center px-4"
        >
          <span><a href="http://localhost/login?redirect=/index">创作者中心</a></span>
        </div>
      </div>
    </header>
  </div>
</template>

<style lang="scss" scoped>
/* 隐藏 el-autocomplete 的边框 */
.top-nav {
  .search-container {
    @include clear-border;
  }
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
}

.avatar-container {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #e8dada;
  overflow: hidden;
  display: inline-block;
  cursor: pointer;
  transition: transform 0.3s ease;
  z-index: 99;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
