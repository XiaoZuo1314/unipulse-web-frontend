<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { DotLottieVue } from '@lottiefiles/dotlottie-vue'
import Plyr from 'plyr'
import 'plyr/dist/plyr.css'

defineOptions({ name: 'DemoPage' })

// Lottie 动画控制状态
const isPlaying = ref(true)
const speed = ref(1)
const loop = ref(true)
const animationUrl = ref('/Chatting-Illustration.json')

// Plyr 播放器
const player = ref<Plyr | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)

// 播放/暂停切换
const togglePlay = () => {
  isPlaying.value = !isPlaying.value
}

onMounted(() => {
  if (videoRef.value) {
    player.value = new Plyr(videoRef.value, {
      controls: [
        'play-large',
        'play',
        'progress',
        'current-time',
        'duration',
        'mute',
        'volume',
        'settings',
        'fullscreen',
      ],
    })
  }
})

onUnmounted(() => {
  player.value?.destroy()
})
</script>

<template>
  <div class="p-8 demo-page">
    <!-- Plyr 视频播放器 -->
    <h1 class="mb-6 text-2xl font-bold text-center">Plyr 视频播放器示例</h1>
    <div class="max-w-3xl mx-auto mb-12">
      <video ref="videoRef" class="plyr-video">
        <source
          src="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-1080p.mp4"
          type="video/mp4"
        />
      </video>
    </div>

    <!-- Lottie 动画 -->
    <h1 class="mb-6 text-2xl font-bold text-center">@lottiefiles/dotlottie-vue 示例</h1>

    <!-- 动画展示区域 -->
    <div class="flex justify-center mb-8">
      <div
        class="flex items-center justify-center overflow-hidden bg-gray-100 shadow-lg w-80 h-80 rounded-xl"
      >
        <DotLottieVue
          :src="animationUrl"
          :autoplay="isPlaying"
          :loop="loop"
          :speed="speed"
          style="width: 100%; height: 100%"
        />
      </div>
    </div>
    <el-skeleton style="width: 240px">
      <template #template>
        <el-skeleton-item variant="image" style="width: 240px; height: 240px" />
        <div style="padding: 14px">
          <el-skeleton-item variant="p" style="width: 50%" />
          <div style="display: flex; align-items: center; justify-items: space-between">
            <el-skeleton-item variant="text" style="margin-right: 16px" />
            <el-skeleton-item variant="text" style="width: 30%" />
          </div>
        </div>
      </template>
    </el-skeleton>

    <!-- 控制面板 -->
    <div class="max-w-md p-6 mx-auto space-y-6 bg-white shadow rounded-xl">
      <!-- 播放/暂停按钮 -->
      <div class="flex items-center justify-between">
        <span class="font-medium text-gray-700">播放状态</span>
        <el-button :type="isPlaying ? 'danger' : 'primary'" @click="togglePlay">
          {{ isPlaying ? '暂停' : '播放' }}
        </el-button>
      </div>

      <!-- 速度控制 -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="font-medium text-gray-700">播放速度</span>
          <span class="font-mono text-blue-600">{{ speed.toFixed(1) }}x</span>
        </div>
        <el-slider v-model="speed" :min="0.1" :max="3" :step="0.1" />
      </div>

      <!-- 循环控制 -->
      <div class="flex items-center justify-between">
        <span class="font-medium text-gray-700">循环播放</span>
        <el-switch v-model="loop" />
      </div>

      <!-- 动画 URL 输入 -->
      <div>
        <label class="block mb-2 font-medium text-gray-700">动画 URL</label>
        <el-input v-model="animationUrl" placeholder="输入 Lottie 动画 URL" clearable />
      </div>
    </div>

    <!-- 使用说明 -->
    <div class="max-w-md p-6 mx-auto mt-8 bg-blue-50 rounded-xl">
      <h2 class="mb-3 text-lg font-semibold text-blue-800">使用说明</h2>
      <ul class="space-y-2 text-sm text-blue-700">
        <li>• 支持加载在线 .lottie 或 .json 格式动画</li>
        <li>• 可通过 <code class="px-1 bg-blue-100 rounded">src</code> 属性指定动画源</li>
        <li>• <code class="px-1 bg-blue-100 rounded">autoplay</code> 控制自动播放</li>
        <li>• <code class="px-1 bg-blue-100 rounded">loop</code> 控制循环播放</li>
        <li>• <code class="px-1 bg-blue-100 rounded">speed</code> 控制播放速度</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.demo-page {
  min-height: 100vh;
}

.plyr-video {
  width: 100%;
  border-radius: 8px;
}
</style>
