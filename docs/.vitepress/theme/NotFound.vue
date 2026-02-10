<template>
  <div class="not-found">
    <div class="container">
      <h1>404</h1>
      <h2>页面未找到</h2>
      <p>抱歉，您访问的页面不存在。</p>
      <p>请检查URL是否正确，或返回<a href="/">首页</a>。</p>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  text-align: center;
}

.container {
  max-width: 600px;
  padding: 2rem;
}

h1 {
  font-size: 4rem;
  margin-bottom: 1rem;
  color: var(--vp-c-text-1);
}

h2 {
  font-size: 2rem;
  margin-bottom: 1rem;
  color: var(--vp-c-text-2);
}

p {
  font-size: 1.1rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  margin-bottom: 0.5rem;
}

a {
  color: var(--vp-c-brand);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}
</style>