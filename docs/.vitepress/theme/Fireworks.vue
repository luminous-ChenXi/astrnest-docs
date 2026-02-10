<template>
  <canvas ref="canvas" class="fireworks-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvas = ref(null)
let animationId = null
let particles = []
let interval = null

class Particle {
  constructor(x, y, color) {
    this.x = x
    this.y = y
    this.color = color
    const angle = Math.random() * Math.PI * 2
    const velocity = Math.random() * 4 + 2
    this.vx = Math.cos(angle) * velocity
    this.vy = Math.sin(angle) * velocity
    this.life = 1
    this.decay = Math.random() * 0.02 + 0.015
    this.gravity = 0.1
  }

  update() {
    this.x += this.vx
    this.y += this.vy
    this.vy += this.gravity
    this.vx *= 0.98
    this.vy *= 0.98
    this.life -= this.decay
  }

  draw(ctx) {
    ctx.save()
    ctx.globalAlpha = this.life
    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

function createFirework(x, y) {
  const colors = [
    '#ff0040', '#ff4000', '#ff8000', '#ffbf00', '#ffff00',
    '#bfff00', '#80ff00', '#40ff00', '#00ff00', '#00ff40',
    '#00ff80', '#00ffbf', '#00ffff', '#00bfff', '#0080ff',
    '#0040ff', '#0000ff', '#4000ff', '#8000ff', '#bf00ff',
    '#ff00ff', '#ff00bf', '#ff0080', '#ff6b6b', '#4ecdc4',
    '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9', '#fd79a8'
  ]
  const color = colors[Math.floor(Math.random() * colors.length)]
  const particleCount = Math.random() * 30 + 20
  
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle(x, y, color))
  }
}

function animate() {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.value.width, canvas.value.height)

  particles = particles.filter(particle => {
    particle.update()
    particle.draw(ctx)
    return particle.life > 0
  })

  animationId = requestAnimationFrame(animate)
}

function resizeCanvas() {
  if (!canvas.value) return
  canvas.value.width = window.innerWidth
  canvas.value.height = window.innerHeight
}

// 点击发射烟花
function handleClick(e) {
  createFirework(e.clientX, e.clientY)
}

onMounted(() => {
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
  animate()

  // 自动发射烟花
  const autoFire = () => {
    if (canvas.value) {
      const x = Math.random() * canvas.value.width
      const y = Math.random() * (canvas.value.height * 0.5) + canvas.value.height * 0.1
      createFirework(x, y)
    }
  }

  /* 
   * ============================================
   * 初始烟花发射配置
   * 取消注释以下代码可在页面加载后自动发射烟花
   * ============================================
   */
  // 初始发射几个烟花（页面加载后 0.5秒、1秒、1.5秒）
  // setTimeout(() => autoFire(), 500)
  // setTimeout(() => autoFire(), 1000)
  // setTimeout(() => autoFire(), 1500)

  /* 
   * ============================================
   * 定时烟花发射配置
   * 取消注释以下代码可启用定时自动发射烟花
   * ============================================
   */
  // 定期发射烟花（每30秒，70%概率）
  // interval = setInterval(() => {
  //   if (Math.random() > 0.3) {
  //     autoFire()
  //   }
  // }, 30000)

  // 点击发射烟花（始终启用）
  window.addEventListener('click', handleClick)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (interval) {
    clearInterval(interval)
  }
  window.removeEventListener('resize', resizeCanvas)
  window.removeEventListener('click', handleClick)
})
</script>

<style scoped>
.fireworks-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 9999;
}
</style>
