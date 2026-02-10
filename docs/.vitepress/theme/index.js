// 主题入口文件
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import Fireworks from './Fireworks.vue'
import Footer from './Footer.vue'

export default {
  extends: DefaultTheme,
  Layout: Layout,
  enhanceApp({ app }) {
    app.component('Fireworks', Fireworks)
    app.component('Footer', Footer)
  }
}

// 导出自定义组件
export { default as NotFound } from './NotFound.vue'
export { default as Layout } from './Layout.vue'
export { default as Fireworks } from './Fireworks.vue'
export { default as Footer } from './Footer.vue'
