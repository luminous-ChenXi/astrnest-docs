<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-content">
        <!-- 左侧：作者信息 -->
        <div class="footer-author">
          <p class="copyright">
            © {{ currentYear }} <a :href="author.link" target="_blank" rel="noopener noreferrer">{{ author.name }}</a>
          </p>
          <p class="copyright">2026 luminous辰汐 All Rights Reserved。</p>
          <p class="license">Released under the GPL v3 License</p>
        </div>

        <!-- 右侧：链接分组 -->
        <div class="footer-links">
          <div v-for="(group, index) in groups" :key="index" class="link-group">
            <h4 class="group-title">
              <span class="group-icon" v-if="group.icon">{{ group.icon }}</span>
              {{ group.title }}
            </h4>
            <ul class="group-links">
              <li v-for="(link, linkIndex) in group.links" :key="linkIndex">
                <a :href="link.link" target="_blank" rel="noopener noreferrer">{{ link.name }}</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 底部：技术栈信息 -->
      <div class="footer-bottom">
        <p>Powered by <a href="https://vitepress.dev" target="_blank" rel="noopener noreferrer">VitePress</a></p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())

const author = {
  name: 'AstrNest Team',
  link: 'https://github.com/luminous-ChenXi/astrnest'
}

const groups = [
  {
    title: '项目',
    icon: '📦',
    links: [
      { name: 'GitHub 仓库', link: 'https://github.com/luminous-ChenXi/astrnest' },
      { name: '更新日志', link: '/changelog' },
      { name: '路线图', link: '/roadmap' },
    ],
  },
  {
    title: '文档',
    icon: '📚',
    links: [
      { name: '快速开始', link: '/zh/quick-start' },
      { name: 'API 文档', link: '/zh/api/' },
      { name: '配置指南', link: '/zh/installation-guide' },
    ],
  },
  {
    title: '社区',
    icon: '💬',
    links: [
      { name: 'GitHub Issues', link: 'https://github.com/luminous-ChenXi/astrnest/issues' },
      { name: 'Discussions', link: 'https://github.com/luminous-ChenXi/astrnest/discussions' },
      { name: 'Discord', link: 'https://discord.gg/hBsqcfwC9Q' }
    ],
  },
]
</script>

<style scoped>
.footer {
  margin-top: 4rem;
  padding: 2rem 0;
  border-top: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-soft);
}

.footer-container {
  max-width: 1152px;
  margin: 0 auto;
  padding: 0 24px;
}

.footer-content {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2rem;
}

/* 左侧作者信息 */
.footer-author {
  flex: 1;
  min-width: 250px;
}

.footer-author .copyright {
  font-size: 14px;
  color: var(--vp-c-text-1);
  margin-bottom: 0.5rem;
}

.footer-author .copyright a {
  color: var(--vp-c-brand);
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s;
}

.footer-author .copyright a:hover {
  color: var(--vp-c-brand-light);
  text-decoration: underline;
}

.footer-author .license {
  font-size: 12px;
  color: var(--vp-c-text-2);
}

/* 右侧链接分组 */
.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 3rem;
}

.link-group {
  min-width: 120px;
}

.group-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.group-icon {
  font-size: 16px;
}

.group-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.group-links li {
  margin-bottom: 0.5rem;
}

.group-links a {
  font-size: 13px;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.2s;
}

.group-links a:hover {
  color: var(--vp-c-brand);
}

/* 底部技术栈信息 */
.footer-bottom {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--vp-c-divider);
  text-align: center;
}

.footer-bottom p {
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.footer-bottom a {
  color: var(--vp-c-brand);
  text-decoration: none;
  transition: color 0.2s;
}

.footer-bottom a:hover {
  color: var(--vp-c-brand-light);
  text-decoration: underline;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .footer-content {
    flex-direction: column;
    gap: 2rem;
  }

  .footer-links {
    gap: 2rem;
  }

  .link-group {
    min-width: 100px;
  }
}
</style>
