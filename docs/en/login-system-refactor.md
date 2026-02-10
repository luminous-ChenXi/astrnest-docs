# AstrNest Login System Refactoring Plan

##  Overview

Transform AstrNest's login system from a standalone login page to a homepage modal popup, while strengthening security protection mechanisms.

##  Refactoring Goals

1. **Login Experience Optimization**: Remove standalone login page, switch to homepage modal login
2. **Security Enhancement**: Improve brute-force protection, add automatic blacklisting
3. **Routing Logic Adjustment**: Unify login entry points, optimize route guards

##  Backend Brute-Force Protection & Banning

### 1. AuthLockState Entity Enhancement

**File Location**: `backend/src/main/java/com/chenxi/astrnest/security/bruteforce/AuthLockState.java`

**Fields to Add**:
```java
@Column(name = "lock_count")
private Integer lockCount = 0;  // Cumulative lock count

@Column(name = "stage")
@Enumerated(EnumType.STRING)
private LockStage stage = LockStage.INITIAL;  // Lock stage
```

### 2. LockStage Enum Enhancement

**File Location**: `backend/src/main/java/com/chenxi/astrnest/security/bruteforce/LockStage.java`

**Add BLOCKED Status**:
```java
public enum LockStage {
    INITIAL,    // Initial state
    LOOSE,      // Loose state
    TIGHT,      // Tight state
    BLOCKED     // Blacklisted state (new)
}
```

### 3. AuthProtectionService Refactoring

**File Location**: `backend/src/main/java/com/chenxi/astrnest/security/bruteforce/AuthProtectionService.java`

**Refactoring Points**:
- ≥5 failures → Lock for 15 minutes
- ≥20 cumulative failures → Lock for 24 hours
- Same environment triggers lock 3 times → Auto-blacklist for 1 year
- Login/Register failures write lock state and return specific error messages
- Successful login clears counters

**Key Code Logic**:
```java
@Service
@RequiredArgsConstructor
public class AuthProtectionService {

    private static final int USER_SHORT_THRESHOLD = 5;   // 5 failures lock 15 min
    private static final int USER_LONG_THRESHOLD = 20;   // 20 failures lock 24 hours
    private static final int IP_SHORT_THRESHOLD = 8;
    private static final int IP_LONG_THRESHOLD = 20;
    private static final int MAX_LOCK_COUNT = 3;         // 3 locks then blacklist

    private static final Duration SHORT_LOCK = Duration.ofMinutes(15);
    private static final Duration LONG_LOCK = Duration.ofHours(24);
    private static final Duration BLOCK_LOCK = Duration.ofDays(365); // Blacklist 1 year

    private void applyFailure(String username, String ip, LockDimension dimension, 
                             int shortThreshold, int longThreshold, String eventType) {
        AuthLockState state = getOrCreate(username, ip, dimension);
        resetWindowIfNeeded(state);
        state.setFailCount(state.getFailCount() + 1);
        state.setLastFailedAt(Instant.now());
        log(eventType, username, ip, "Credential verification failed");

        boolean locked = false;
        
        // ≥20 cumulative failures lock 24 hours
        if (state.getFailCount() >= longThreshold) {
            state.setLockedUntil(Instant.now().plus(LONG_LOCK));
            state.setLockReason("Too many cumulative failures, locked for 24 hours");
            state.setLockCount(state.getLockCount() + 1);
            state.setFailCount(0);
            state.setStage(LockStage.TIGHT);
            locked = true;
        } 
        // ≥5 failures lock 15 minutes
        else if (state.getFailCount() >= shortThreshold) {
            state.setLockedUntil(Instant.now().plus(SHORT_LOCK));
            state.setLockReason("Too many consecutive failures, locked for 15 minutes");
            state.setLockCount(state.getLockCount() + 1);
            state.setFailCount(0);
            locked = true;
        }

        // Same environment triggers lock 3 times → Auto-blacklist 1 year
        if (state.getLockCount() >= MAX_LOCK_COUNT && state.getStage() != LockStage.BLOCKED) {
            state.setLockedUntil(Instant.now().plus(BLOCK_LOCK));
            state.setLockReason("Multiple protection triggers, environment temporarily blacklisted");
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

##  Frontend Login Experience Refactoring

### 1. Create Homepage Login Modal Component

**File Location**: `frontend/src/components/LoginModal.vue`

**Component Features**:
- Form validation (username, password, captcha)
- Display backend error messages
- Trigger parent navigation on successful login
- Support remember password

**Core Code Structure**:
```vue
<template>
  <el-dialog
    v-model="visible"
    title="Login"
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
      <el-form-item label="Username" prop="username">
        <el-input v-model="form.username" placeholder="Enter username" />
      </el-form-item>
      
      <el-form-item label="Password" prop="password">
        <el-input 
          v-model="form.password" 
          type="password" 
          placeholder="Enter password"
          show-password
        />
      </el-form-item>
      
      <el-form-item v-if="showCaptcha" label="Captcha" prop="captcha">
        <div class="captcha-row">
          <el-input v-model="form.captcha" placeholder="Enter captcha" />
          <img :src="captchaUrl" @click="refreshCaptcha" class="captcha-img" />
        </div>
      </el-form-item>
      
      <el-form-item>
        <el-checkbox v-model="form.remember">Remember me</el-checkbox>
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">Cancel</el-button>
        <el-button type="primary" @click="handleLogin" :loading="loading">
          Login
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
  username: [{ required: true, message: 'Please enter username', trigger: 'blur' }],
  password: [{ required: true, message: 'Please enter password', trigger: 'blur' }],
  captcha: [{ required: true, message: 'Please enter captcha', trigger: 'blur' }]
}

const handleLogin = async () => {
  try {
    await formRef.value.validate()
    loading.value = true
    
    await userStore.login(form)
    
    // Login success, trigger parent navigation
    emit('login-success')
    
    // If redirect parameter exists, navigate to specified page
    const redirect = route.query.redirect
    if (redirect) {
      router.push(redirect)
    }
  } catch (error) {
    // Display backend error message
    ElMessage.error(error.response?.data?.message || 'Login failed')
  } finally {
    loading.value = false
  }
}
</script>
```

### 2. Homepage Integration with Login Modal

**File Location**: `frontend/src/views/PublicLandingView.vue`

**Refactoring Points**:
- Add login modal component to homepage
- Monitor login status, show modal when not logged in
- Support auto-popup via URL parameters

**Core Code**:
```vue
<template>
  <div class="public-landing">
    <!-- Page content -->
    
    <!-- Login Modal -->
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
  // Auto-popup if URL has showLogin parameter
  if (route.query.showLogin === 'true') {
    showLoginModal.value = true
  }
})

const handleLoginSuccess = () => {
  showLoginModal.value = false
  // Refresh page or navigate to user center
}
</script>
```

### 3. Route Guard Refactoring

**File Location**: `frontend/src/router/index.js`

**Refactoring Points**:
- Remove `/login` route
- Guard redirects to homepage and auto-pops login modal when accessing protected pages without login
- Add `redirect` parameter, return to original page after successful login

**Core Code**:
```javascript
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // Remove /login route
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
    // ... other routes
  ]
})

// Route guard
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    // Not logged in accessing protected page, redirect to homepage with login modal
    next({
      path: '/',
      query: { 
        showLogin: 'true',
        redirect: to.fullPath  // Save original page path
      }
    })
  } else {
    next()
  }
})

export default router
```

### 4. Navigation Bar Refactoring

**File Location**: `frontend/src/components/Navbar.vue`

**Refactoring Points**:
- "Go to Login" link changed to trigger homepage modal
- User navigation logout also returns to homepage modal

**Core Code**:
```vue
<template>
  <nav class="navbar">
    <!-- Other navigation items -->
    
    <template v-if="!userStore.isLoggedIn">
      <!-- Changed to trigger modal instead of navigating to login page -->
      <el-button type="primary" @click="showLogin">Login</el-button>
      <el-button @click="goToRegister">Register</el-button>
    </template>
    
    <template v-else>
      <el-dropdown>
        <span class="user-info">
          {{ userStore.userInfo.username }}
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="goToProfile">Profile</el-dropdown-item>
            <el-dropdown-item @click="handleLogout">Logout</el-dropdown-item>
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
  // If on homepage, trigger modal directly
  if (router.currentRoute.value.path === '/') {
    // Trigger modal via event bus or provide/inject
    emitter.emit('show-login-modal')
  } else {
    // Not on homepage, navigate to homepage with login modal
    router.push({
      path: '/',
      query: { showLogin: 'true' }
    })
  }
}

const handleLogout = async () => {
  await userStore.logout()
  // Return to homepage after logout
  router.push('/')
}
</script>
```

##  Route Adjustment Checklist

### Files to Modify

1. **Route Configuration File**
   - File: `frontend/src/router/index.js`
   - Action: Remove `/login` route, modify route guard logic

2. **Navigation Component**
   - File: `frontend/src/components/Navbar.vue`
   - Action: Modify login button logic

3. **Register Page**
   - File: `frontend/src/views/RegisterView.vue`
   - Action: "Already have an account? Login" link changed to trigger modal

4. **Forgot Password Page**
   - File: `frontend/src/views/ForgotPasswordView.vue`
   - Action: "Remember password? Login" link changed to trigger modal

5. **Homepage Component**
   - File: `frontend/src/views/PublicLandingView.vue`
   - Action: Integrate login modal component

6. **Login Modal Component (New)**
   - File: `frontend/src/components/LoginModal.vue`
   - Action: Create new login modal component

##  Implementation Steps

### Phase 1: Backend Refactoring
1. Modify `AuthLockState` entity, add `lockCount` and `stage` fields
2. Update `LockStage` enum, add `BLOCKED` status
3. Improve `AuthProtectionService` brute-force logic
4. Run database migration to add new fields

### Phase 2: Frontend Refactoring
1. Create `LoginModal.vue` login modal component
2. Modify `PublicLandingView.vue` to integrate modal
3. Update route configuration, remove `/login` route
4. Modify route guard to support auto-popup login modal
5. Update navigation bar component
6. Modify login links on register/forgot password pages

### Phase 3: Testing & Verification
1. Test brute-force protection (multiple failed logins)
2. Test modal login flow
3. Test route guard redirects
4. Test redirect after successful login

##  Important Notes

1. **Database Migration**: Execute database migration after adding new fields
2. **Compatibility**: Ensure existing user login status is not affected
3. **User Experience**: Consider mobile adaptation for modal login
4. **Security**: Strengthen captcha and brute-force mechanisms

##  Database Migration Script

```sql
-- Add lock_count column
ALTER TABLE auth_lock_state ADD COLUMN lock_count INT DEFAULT 0;

-- Add stage column
ALTER TABLE auth_lock_state ADD COLUMN stage VARCHAR(20) DEFAULT 'INITIAL';

-- Update existing data
UPDATE auth_lock_state SET lock_count = 0 WHERE lock_count IS NULL;
UPDATE auth_lock_state SET stage = 'INITIAL' WHERE stage IS NULL;
```

---

**After Refactoring**: 
- [x] Login only through homepage modal
- [x] Improved brute-force protection (5 times/15 min, 20 times/24 hours, 3 locks blacklist 1 year)
- [x] Route guard auto-redirects and pops login modal
- [x] All login entry points unified to modal mode