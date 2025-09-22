<script setup lang="ts">
import TopNav from '@/components/TopNav/index.vue'
</script>

<template>
  <div class="h-screen flex justify-center ">
    <!-- 顶部导航栏 -->
    <div class="container ">
      <TopNav></TopNav>
      <router-view></router-view>
    </div>

  </div>
</template>

<style scoped></style>
