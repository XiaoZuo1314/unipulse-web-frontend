<script setup lang="ts">
import { ref } from "vue"
import { useRouter } from "vue-router";

defineOptions({ name: 'TopNav' })

const dataSource = [
  {
    label: '选项1',
    value: '选项1',
  },
];
const value = ref('');
const router = useRouter()

// 从本地获取token
const loginToken = localStorage.getItem('token')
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
        <a-auto-complete v-model:value="value" class="w-full self-center"
          popup-class-name="certain-category-search-dropdown" :dropdown-match-select-width="500" :options="dataSource"
          :bordered="false" placeholder="请输入搜索内容">
        </a-auto-complete>
        <div class="input-button  w-10 h-10 flex justify-center cursor-pointer">
          <img src="../../assets/icons/搜索.svg" alt="" class="w-5 h-5 self-center ">
        </div>
      </div>
      <!-- 右菜单 -->
      <div class="right-menu flex text-[var(--color-secondary)] cursor-pointer ">
        <div class="creator-center hover:bg-[var(--color-bg)] rounded-full h-10 leading-10 self-center px-4 ">创作中心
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

<style lang="scss" scoped></style>
