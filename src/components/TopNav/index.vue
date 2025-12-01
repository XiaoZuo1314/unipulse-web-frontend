<script setup lang="ts">
import { ref } from "vue"
import { useRouter } from "vue-router";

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
];
const value = ref('');
const router = useRouter()

// 从本地获取token
const loginToken = localStorage.getItem('token')

// 跳转创作中心
</script>

<template>
  <!-- 顶部导航栏组件 -->
  <div class="top-nav ">
    <header class="flex justify-between h-[72px] leading-[72px]">
      <div class="logo flex">
        <a href="#" class=" w-16 self-center ">
          <img src="../../assets/images/logo2.png" alt="">
        </a>
        <p class="text-[#6DC1F9] cursor-pointer">知校</p>
      </div>

      <!-- 搜索框组件 -->
      <div
        class="search-container w-[533px] self-center bg-[var(--color-bg)] pl-3 pr-3 rounded-full h-10 leading-10 flex ml-8">
        <el-autocomplete v-model="value" class="w-full self-center"
          :fetch-suggestions="(queryString: string, cb: (results: any[]) => void) => cb(dataSource.filter(item => item.value.includes(queryString)))"
          :trigger-on-focus="false" placeholder="请输入搜索内容" clearable>
        </el-autocomplete>
        <div class="input-button  w-10 h-10 flex justify-center cursor-pointer items-center">
          <el-icon :size="20">
            <Search />
          </el-icon>
        </div>
      </div>
      <!-- 右菜单 -->
      <div class="right-menu flex text-[var(--color-secondary)] cursor-pointer ">
        <div class="creator-center hover:bg-[var(--color-bg)] rounded-full h-10 leading-10 self-center px-4">
          <span><a href="http://localhost/login?redirect=/index">创作者中心</a></span>
        </div>
        <div class="login hover:bg-[var(--color-bg)] rounded-full h-10 leading-10 self-center px-4"
          @click="router.push('/login')" v-if="!loginToken">
          <span>登录</span>
        </div>
        <div v-else class="flex items-center">
          <img src="../../assets/images/头像.jpg" alt="" class="w-10 h-10 rounded-full">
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
</style>
