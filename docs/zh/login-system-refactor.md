# AstrNest 登录系统改造方案

##  改造概述

将AstrNest的登录系统从独立登录页改为首页弹窗模式，并加强安全防护机制。

##  改造目标

1. **登录体验优化**：移除独立登录页，改为首页弹窗登录
2. **安全防护加强**：完善防爆破机制，增加自动拉黑功能
3. **路由逻辑调整**：统一登录入口，优化路由守卫

##  后端防爆破与封禁改造

### 1. AuthLockState 实体类增强

**文件位置**: `backend/src/main/java/com/chenxi/astrnest/security/bruteforce/AuthLockState.java`

**需要添加的字段**:
```java
@Column(name = "lock_count")
private Integer lockCount = 0;  // 累计锁定次数

@Column(name = "stage")
@Enumerated(EnumType.STRING)
private LockStage stage = LockStage.INITIAL;  // 锁定阶段
```

### 2. LockStage 枚举增强

**文件位置**: `backend/src/main/java/com/chenxi/astrnest/security/bruteforce/LockStage.java`

**添加 BLOCKED 状态**:
```java
public enum LockStage {
    INITIAL,    // 初始状态
    LOOSE,      // 宽松状态
    TIGHT,      // 严格状态
    BLOCKED     // 拉黑状态（新增）
}
```

### 3. AuthProtectionService 改造

**文件位置**: `backend/src/main/java/com/chenxi/astrnest/security/bruteforce/AuthProtectionService.java`

**改造要点**:
- 失败 ≥5 次锁 15 分钟
- 累计失败 ≥20 次锁 24 小时
- 同一环境触发锁定满 3 次自动拉黑一年
- 登录/注册失败都会写入锁定状态并返回具体报错文案
- 成功登录清空计数

**关键代码逻辑**:
```java
@Service
@RequiredArgsConstructor
public class AuthProtectionService {

    private static final int USER_SHORT_THRESHOLD = 5;   // 5次失败锁15分钟
    private static final int USER_LONG_THRESHOLD = 20;   // 20次失败锁24小时
    private static final int IP_SHORT_THRESHOLD = 8;
    private static final int IP_LONG_THRESHOLD = 20;
    private static final int MAX_LOCK_COUNT = 3;         // 3次锁定后拉黑

    private static final Duration SHORT_LOCK = Duration.ofMinutes(15);
    private static final Duration LONG_LOCK = Duration.ofHours(24);
    private static final Duration BLOCK_LOCK = Duration.ofDays(365); // 拉黑一年

    private void applyFailure(String username, String ip, LockDimension dimension, 
                             int shortThreshold, int longThreshold, String eventType) {
        AuthLockState state = getOrCreate(username, ip, dimension);
        resetWindowIfNeeded(state);
        state.setFailCount(state.getFailCount() + 1);
        state.setLastFailedAt(Instant.now());
        log(eventType, username, ip, "凭证校验失败");

        boolean locked = false;
        
        // 累计失败 ≥20 次锁 24 小时
        if (state.getFailCount() >= longThreshold) {
            state.setLockedUntil(Instant.now().plus(LONG_LOCK));
            state.setLockReason("累计失败过多，已锁定24小时");
            state.setLockCount(state.getLockCount() + 1);
            state.setFailCount(0);
            state.setStage(LockStage.TIGHT);
            locked = true;
        } 
        // 失败 ≥5 次锁 15 分钟
        else if (state.getFailCount() >= shortThreshold) {
            state.setLockedUntil(Instant.now().plus(SHORT_LOCK));
            state.setLockReason("连续失败过多，已锁定15分钟");
            state.setLockCount(state.getLockCount() + 1);
            state.setFailCount(0);
            locked = true;
        }

        // 同一环境触发锁定满 3 次自动拉黑一年
        if (state.getLockCount() >= MAX_LOCK_COUNT && state.getStage() != LockStage.BLOCKED) {
            state.setLockedUntil(Instant.now().plus(BLOCK_LOCK));
            state.setLockReason("多次触发保护，已暂时拉黑该环境");
            state.setStage(LockStage.BLOCKED);
            locked = true;
        }

        if (locked) {
            log(eventType.equals("REGISTER_FAIL") ? "REGISTER_LOCK" : "LOGIN_LOCK", 
                username, ip, state.getLockReason());
        }
        lockStateRepository.save(state);
    }
}
```

##  前端登录体验改造

### 1. 创建首页登录弹窗组件

**文件位置**: `frontend/src/components/LoginModal.vue`

**组件功能**:
- 表单校验（用户名、密码、验证码）
- 展示后端错误信息
- 成功登录后触发父级跳转
- 支持记住密码

**核心代码结构**:
```vue
<template>
  <el-dialog
    v-model="visible"
    title="登录"
    width="400px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
    >
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" placeholder="请输入用户名" />
      </el-form-item>
      
      <el-form-item label="密码" prop="password">
        <el-input 
          v-model="form.password" 
          type="password" 
          placeholder="请输入密码"
          show-password
        />
      </el-form-item>
      
      <el-form-item v-if="showCaptcha" label="验证码" prop="captcha">
        <div class="captcha-row">
          <el-input v-model="form.captcha" placeholder="请输入验证码" />
          <img :src="captchaUrl" @click="refreshCaptcha" class="captcha-img" />
        </div>
      </el-form-item>
      
      <el-form-item>
        <el-checkbox v-model="form.remember">记住我</el-checkbox>
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleLogin" :loading="loading">
          登录
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter, useRoute } from 'vue-router'

const props = defineProps({
  modelValue: Boolean
})

const emit = defineEmits(['update:modelValue', 'login-success'])

const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const form = reactive({
  username: '',
  password: '',
  captcha: '',
  remember: false
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

const handleLogin = async () => {
  try {
    await formRef.value.validate()
    loading.value = true
    
    await userStore.login(form)
    
    // 登录成功，触发父级跳转
    emit('login-success')
    
    // 如果有redirect参数，跳转到指定页面
    const redirect = route.query.redirect
    if (redirect) {
      router.push(redirect)
    }
  } catch (error) {
    // 展示后端错误信息
    ElMessage.error(error.response?.data?.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>
```

### 2. 首页集成登录弹窗

**文件位置**: `frontend/src/views/PublicLandingView.vue`

**改造要点**:
- 在首页添加登录弹窗组件
- 监听登录状态，未登录时显示弹窗
- 支持通过URL参数自动弹出登录框

**核心代码**:
```vue
<template>
  <div class="public-landing">
    <!-- 页面内容 -->
    
    <!-- 登录弹窗 -->
    <LoginModal 
      v-model="showLoginModal"
      @login-success="handleLoginSuccess"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import LoginModal from '@/components/LoginModal.vue'

const route = useRoute()
const showLoginModal = ref(false)

onMounted(() => {
  // 如果URL中有showLogin参数，自动弹出登录框
  if (route.query.showLogin === 'true') {
    showLoginModal.value = true
  }
})

const handleLoginSuccess = () => {
  showLoginModal.value = false
  // 刷新页面或跳转到用户中心
}
</script>
```

### 3. 路由守卫改造

**文件位置**: `frontend/src/router/index.js`

**改造要点**:
- 移除 `/login` 路由
- 守卫在未登录访问受保护页时跳转到首页并自动弹出登录框
- 添加 `redirect` 参数，登录成功后返回原页面

**核心代码**:
```javascript
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 移除 /login 路由
    {
      path: '/',
      name: 'Home',
      component: () => import('@/views/PublicLandingView.vue')
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { requiresAuth: true }
    },
    // ... 其他路由
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    // 未登录访问受保护页面，跳转到首页并弹出登录框
    next({
      path: '/',
      query: { 
        showLogin: 'true',
        redirect: to.fullPath  // 保存原页面路径
      }
    })
  } else {
    next()
  }
})

export default router
```

### 4. 导航栏改造

**文件位置**: `frontend/src/components/Navbar.vue`

**改造要点**:
- "去登录"链接改为触发首页弹窗
- 用户导航登出后也回首页弹窗

**核心代码**:
```vue
<template>
  <nav class="navbar">
    <!-- 其他导航项 -->
    
    <template v-if="!userStore.isLoggedIn">
      <!-- 改为触发弹窗而不是跳转登录页 -->
      <el-button type="primary" @click="showLogin">登录</el-button>
      <el-button @click="goToRegister">注册</el-button>
    </template>
    
    <template v-else>
      <el-dropdown>
        <span class="user-info">
          {{ userStore.userInfo.username }}
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="goToProfile">个人中心</el-dropdown-item>
            <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>
  </nav>
</template>

<script setup>
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

const showLogin = () => {
  // 如果在首页，直接触发弹窗
  if (router.currentRoute.value.path === '/') {
    // 通过事件总线或provide/inject触发弹窗
    emitter.emit('show-login-modal')
  } else {
    // 不在首页，跳转到首页并弹出登录框
    router.push({
      path: '/',
      query: { showLogin: 'true' }
    })
  }
}

const handleLogout = async () => {
  await userStore.logout()
  // 登出后回首页
  router.push('/')
}
</script>
```

##  路由调整清单

### 需要修改的文件

1. **路由配置文件**
   - 文件: `frontend/src/router/index.js`
   - 操作: 移除 `/login` 路由，修改路由守卫逻辑

2. **导航组件**
   - 文件: `frontend/src/components/Navbar.vue`
   - 操作: 修改登录按钮逻辑

3. **注册页面**
   - 文件: `frontend/src/views/RegisterView.vue`
   - 操作: "已有账号？去登录" 链接改为触发弹窗

4. **忘记密码页面**
   - 文件: `frontend/src/views/ForgotPasswordView.vue`
   - 操作: "想起密码？去登录" 链接改为触发弹窗

5. **首页组件**
   - 文件: `frontend/src/views/PublicLandingView.vue`
   - 操作: 集成登录弹窗组件

6. **登录弹窗组件（新建）**
   - 文件: `frontend/src/components/LoginModal.vue`
   - 操作: 创建新的登录弹窗组件

##  实施步骤

### 第一阶段：后端改造
1. 修改 `AuthLockState` 实体类，添加 `lockCount` 和 `stage` 字段
2. 更新 `LockStage` 枚举，添加 `BLOCKED` 状态
3. 完善 `AuthProtectionService` 的防爆破逻辑
4. 运行数据库迁移，添加新字段

### 第二阶段：前端改造
1. 创建 `LoginModal.vue` 登录弹窗组件
2. 修改 `PublicLandingView.vue` 集成弹窗
3. 更新路由配置，移除 `/login` 路由
4. 修改路由守卫，支持自动弹出登录框
5. 更新导航栏组件
6. 修改注册/忘记密码页面的登录链接

### 第三阶段：测试验证
1. 测试防爆破功能（多次失败登录）
2. 测试弹窗登录流程
3. 测试路由守卫跳转
4. 测试登录成功后重定向

##  注意事项

1. **数据库迁移**: 添加新字段后需要执行数据库迁移
2. **兼容性**: 确保现有用户的登录状态不受影响
3. **用户体验**: 弹窗登录要考虑移动端适配
4. **安全性**: 加强验证码和防爆破机制

##  数据库迁移脚本

```sql
-- 添加 lock_count 字段
ALTER TABLE auth_lock_state ADD COLUMN lock_count INT DEFAULT 0;

-- 添加 stage 字段
ALTER TABLE auth_lock_state ADD COLUMN stage VARCHAR(20) DEFAULT 'INITIAL';

-- 更新现有数据
UPDATE auth_lock_state SET lock_count = 0 WHERE lock_count IS NULL;
UPDATE auth_lock_state SET stage = 'INITIAL' WHERE stage IS NULL;
```

---

**改造完成后**: 
- [x] 登录仅通过首页弹窗
- [x] 防爆破机制完善（5次/15分钟，20次/24小时，3次锁定拉黑1年）
- [x] 路由守卫自动跳转并弹出登录框
- [x] 所有登录入口统一为弹窗模式