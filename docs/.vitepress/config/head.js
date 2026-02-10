export default [
  // 网站图标
  ['link', { rel: 'icon', href: '/favicon.png' }],
  
  // 移动端适配
  ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0' }],
  
  // SEO 优化
  ['meta', { name: 'keywords', content: 'AstrNest, 图床, 图片上传, 内容管理, Spring Boot, Vue 3, 云存储' }],
  ['meta', { name: 'author', content: 'AstrNest Team' }],
  
  // Open Graph
  ['meta', { property: 'og:type', content: 'website' }],
  ['meta', { property: 'og:site_name', content: 'AstrNest' }],
  ['meta', { property: 'og:locale', content: 'zh_CN' }],
  
  // Twitter Card
  ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ['meta', { name: 'twitter:creator', content: '@astrnest' }]
]