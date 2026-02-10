<template>
  <div>
    <Fireworks v-if="isHome" />
    <DefaultTheme.Layout v-if="!page.isNotFound">
      <template #layout-bottom>
        <Footer v-if="isHome" />
      </template>
    </DefaultTheme.Layout>
    <NotFound v-else />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useData, useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import NotFound from './NotFound.vue'
import Fireworks from './Fireworks.vue'
import Footer from './Footer.vue'

const { page } = useData()
const route = useRoute()

// 判断是否为首页
const isHome = computed(() => {
  // 首页路径通常是 '/' 或 '/index.html' 或 '/zh/' 等
  const path = route.path
  return path === '/' || path === '/index.html' || path.endsWith('/')
})
</script>
