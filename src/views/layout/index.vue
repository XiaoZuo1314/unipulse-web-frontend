<script setup lang="ts">
// import { ref } from "vue"
defineOptions({ name: 'UniLayout' })


</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
    <div class="max-w-4xl mx-auto">
      <!-- 标题区域 -->
      <div class="text-center mb-12">
        <h1 class="text-4xl font-bold text-gray-800 mb-4 font-sans">Tailwind CSS + HarmonyOS 字体测试</h1>
        <p class="text-lg text-gray-600 font-sans">验证 HarmonyOS 字体在 Tailwind CSS 中的应用效果</p>
        <p class="text-sm text-blue-600 mt-2 font-harmony">使用 font-harmony 类的 HarmonyOS 字体</p>
      </div>

      <!-- 卡片网格 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <!-- 卡片1 - 颜色测试 -->
        <div class="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <h3 class="text-xl font-semibold text-blue-600 mb-3">颜色测试</h3>
          <div class="space-y-2">
            <div class="w-full h-4 bg-red-500 rounded"></div>
            <div class="w-full h-4 bg-green-500 rounded"></div>
            <div class="w-full h-4 bg-blue-500 rounded"></div>
            <div class="w-full h-4 bg-yellow-500 rounded"></div>
          </div>
        </div>

        <!-- 卡片2 - HarmonyOS 字体测试 -->
        <div class="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <h3 class="text-xl font-semibold text-green-600 mb-3 font-sans">HarmonyOS 字体测试</h3>
          <div class="space-y-3">
            <div class="border-l-4 border-blue-400 pl-3">
              <p class="text-sm text-gray-500 font-sans font-normal">font-sans + font-normal (400)</p>
              <p class="text-base text-gray-700 font-sans font-medium">font-sans + font-medium (500)</p>
              <p class="text-lg text-gray-800 font-sans font-semibold">font-sans + font-semibold (600)</p>
              <p class="text-xl text-gray-900 font-sans font-bold">font-sans + font-bold (700)</p>
            </div>
            <div class="border-l-4 border-green-400 pl-3">
              <p class="text-base text-purple-600 font-harmony">font-harmony 专用类</p>
              <p class="text-sm text-gray-600 font-harmony">HarmonyOS 鸿蒙字体显示效果</p>
            </div>
          </div>
        </div>

        <!-- 卡片3 - 布局测试 -->
        <div class="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
          <h3 class="text-xl font-semibold text-purple-600 mb-3">布局测试</h3>
          <div class="flex items-center justify-between mb-3 ">
            <span class="text-sm bg-gray-100 px-2 py-1 rounded">Flex</span>
            <span class="text-sm bg-gray-100 px-2 py-1 rounded">Center</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div class="bg-indigo-100 h-8 rounded"></div>
            <div class="bg-indigo-200 h-8 rounded"></div>
          </div>
        </div>
      </div>

      <!-- 按钮测试 -->
      <div class="text-center space-x-4">
        <button
          class="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200">
          主要按钮
        </button>
        <button
          class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-6 rounded-lg transition-colors duration-200">
          次要按钮
        </button>
        <button
          class="border-2 border-green-500 text-green-500 hover:bg-green-500 hover:text-white font-medium py-2 px-6 rounded-lg transition-all duration-200">
          边框按钮
        </button>
      </div>

      <!-- 响应式测试提示 -->
      <div class="mt-12 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
        <p class="text-yellow-800">
          <span class="font-semibold">响应式测试：</span>
          请尝试调整浏览器窗口大小，观察网格布局的变化
        </p>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
