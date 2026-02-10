import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'AstrNest',
  description: '现代化全栈图床与内容治理平台',

  // GitHub Pages 部署配置
  base: '/AstrNest-docs/',

  // 路径重写配置
  rewrites: {
    'zh/:rest*': ':rest*'
  },
  
  // 启用干净的URL
  cleanUrls: true,
  
  // 网站头部配置
  head: [
    [
      'link',
      { rel: 'icon', type: 'image/png', href: '/favicon.png' }
    ]
  ],
  
  // 主题配置
  themeConfig: {
    logo: { src: '/logo.png', width: 24, height: 24 }
  },
  
  // Markdown 配置
  markdown: {
    lineNumbers: true
  },
  
  // 多语言配置
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'AstrNest',
      description: '现代化全栈图床与内容治理平台',
      themeConfig: {
        nav: [
          { text: '首页', link: '/' },
          { text: '项目介绍', link: '/what-is-project' },
          { text: '快速开始', link: '/quick-start' },
          { text: '部署指南', link: '/deploy/' },
          { text: 'API文档', link: '/api/' },
          { text: '常见问题', link: '/faq' }
        ],
        sidebar: [
          {
            text: '简介',
            items: [
              { text: '什么是 AstrNest', link: '/what-is-project' },
              { text: '常见问题', link: '/faq' }
            ]
          },
          {
            text: '部署',
            collapsed: false,
            items: [
              { text: '部署概览', link: '/deploy/' },
              { text: '推荐部署', link: '/deploy/recommended' },
              { text: 'Docker 部署', link: '/deploy/docker' },
              { text: '直接部署', link: '/deploy/direct' },
              { text: 'Serverless 部署', link: '/deploy/serverless' }
            ]
          },
          {
            text: '配置',
            collapsed: false,
            items: [
              { text: '安装配置指南', link: '/installation-guide' },
              { text: 'AstrNest 配置文件', link: '/config/astrnest-config' }
            ]
          },
          {
            text: 'API文档',
            collapsed: true,
            items: [
              { text: 'API概览', link: '/api/' },
              { text: '用户接口', link: '/api/user' },
              { text: '上传接口', link: '/api/upload' }
            ]
          },
          {
            text: '使用',
            collapsed: true,
            items: [
              { text: '快速开始', link: '/quick-start' },
              { text: 'WebUI', link: '/use/webui' }
            ]
          },
          {
            text: '开发',
            collapsed: true,
            items: [
              { text: '登录系统改造', link: '/login-system-refactor' }
            ]
          }
        ],
        socialLinks: [
          { icon: 'github', link: 'https://github.com/luminous-ChenXi/astrnest-docs' }
        ],
        editLink: {
          pattern: 'https://github.com/luminous-ChenXi/astrnest-docs/edit/main/docs/:path',
          text: '发现文档有问题？在 GitHub 上编辑此页'
        },
        search: {
          provider: 'local'
        }
      }
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'AstrNest',
      description: 'Modern Full-Stack Image Hosting and Content Governance Platform',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Project Introduction', link: '/en/what-is-project' },
          { text: 'Quick Start', link: '/en/quick-start' },
          { text: 'Deployment Guide', link: '/en/deploy/' },
          { text: 'API Documentation', link: '/en/api/' },
          { text: 'FAQ', link: '/en/faq' }
        ],
        sidebar: {
          '/en/': [
            {
              text: 'Introduction',
              items: [
                { text: 'What is AstrNest', link: '/en/what-is-project' },
                { text: 'FAQ', link: '/en/faq' }
              ]
            },
            {
              text: 'Deployment',
              collapsed: false,
              items: [
                { text: 'Deployment Overview', link: '/en/deploy/' },
              { text: 'Recommended Deployment', link: '/en/deploy/recommended' },
              { text: 'Docker Deployment', link: '/en/deploy/docker' },
              { text: 'Direct Deployment', link: '/en/deploy/direct' },
              { text: 'Serverless Deployment', link: '/en/deploy/serverless' }
              ]
            },
            {
              text: 'Configuration',
              collapsed: false,
              items: [
                { text: 'Installation Guide', link: '/en/installation-guide' },
                { text: 'AstrNest Configuration Files', link: '/en/config/astrnest-config' }
              ]
            },
            {
              text: 'API Documentation',
              collapsed: true,
              items: [
                { text: 'API Overview', link: '/en/api/' },
                { text: 'User API', link: '/en/api/user' },
                { text: 'Upload API', link: '/en/api/upload' }
              ]
            },
            {
              text: 'Usage',
              collapsed: true,
              items: [
                { text: 'Quick Start', link: '/en/quick-start' },
                { text: 'WebUI', link: '/en/use/webui' }
              ]
            },
            {
              text: 'Development',
              collapsed: true,
              items: [
                { text: 'Login System Refactoring', link: '/en/login-system-refactor' }
              ]
            }
          ]
        },
        socialLinks: [
          { icon: 'github', link: 'https://github.com/luminous-ChenXi/astrnest-docs' }
        ],
        editLink: {
          pattern: 'https://github.com/luminous-ChenXi/astrnest-docs/edit/main/docs/:path',
          text: 'Found a problem with the documentation? Edit this page on GitHub'
        },
        search: {
          provider: 'local'
        }
      }
    }
  },
  
  // 最后更新时间
  lastUpdated: true,
  
  // 忽略死链接检查
  ignoreDeadLinks: [
    // 忽略示例代码中的localhost链接
    /^http:\/\/localhost/,
    // 忽略API链接（这些是示例代码）
    /^\/en\/api/,
    /^\/zh\/api/
  ]
})