<template>
  <div id="userLoginPage">
    <div class="login-wrapper">
      <div class="brand">
        <img :src="logoUrl" alt="logo" class="brand-logo" />
        <div class="brand-text">
          <h1 class="brand-title">鱼皮云图库</h1>
          <p class="brand-subtitle">管理和分享你的图片资源</p>
        </div>
      </div>

      <a-card class="login-card" :bordered="false">
        <h2 class="form-title">账号登录</h2>

        <a-form
          name="loginForm"
          :model="formState"
          layout="vertical"
          @finish="onFinish"
        >
          <a-form-item label="账号" name="userAccount">
            <a-input
              v-model:value="formState.userAccount"
              placeholder="请输入账号"
              size="large"
              autocomplete="username"
            >
              <template #prefix><UserOutlined class="input-icon" /></template>
            </a-input>
          </a-form-item>

          <a-form-item label="密码" name="userPassword">
            <a-input-password
              v-model:value="formState.userPassword"
              placeholder="请输入密码"
              size="large"
              autocomplete="current-password"
            >
              <template #prefix><LockOutlined class="input-icon" /></template>
            </a-input-password>
          </a-form-item>

          <div class="form-options">
            <a-checkbox v-model:checked="rememberAccount">记住账号密码</a-checkbox>
          </div>

          <a-form-item style="margin-bottom: 0">
            <a-button type="primary" html-type="submit" block :loading="loading" size="large">
              登录
            </a-button>
          </a-form-item>

          <div class="form-footer">
            <router-link to="/user/register" class="register-link">
              还没有账号？立即注册
            </router-link>
          </div>
        </a-form>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { userLoginUsingPost } from '@/api/userController'
import { useLoginUserStore } from '@/stores/loginUser'
import logoUrl from '@/assets/logo.png'

const STORAGE_KEY = 'login-account'

interface SavedLogin {
  userAccount: string
  userPassword: string
}

interface FormState {
  userAccount: string
  userPassword: string
}

const router = useRouter()
const route = useRoute()
const loginUserStore = useLoginUserStore()
const loading = ref(false)
const rememberAccount = ref(true)

const formState = reactive<FormState>({
  userAccount: '',
  userPassword: '',
})

const loadRememberedAccount = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as SavedLogin
    if (saved.userAccount) {
      formState.userAccount = saved.userAccount
      formState.userPassword = saved.userPassword ?? ''
      rememberAccount.value = true
    }
  } catch {
    // 脏数据忽略
  }
}

onMounted(loadRememberedAccount)

// 提交时手动校验：空字段提示
const onFinish = async (values: FormState) => {
  if (!values.userAccount || !values.userAccount.trim()) {
    message.warning('请输入账号')
    return
  }
  if (!values.userPassword) {
    message.warning('请输入密码')
    return
  }

  loading.value = true
  try {
    const res = await userLoginUsingPost(values)
    if (res.data.code === 0 && res.data.data) {
      loginUserStore.setLoginUser(res.data.data)
      message.success('登录成功')
      const toSave: SavedLogin = rememberAccount.value
        ? { userAccount: values.userAccount, userPassword: values.userPassword }
        : { userAccount: values.userAccount, userPassword: '' }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
      const redirect = (route.query.redirect as string) || '/'
      router.push(redirect)
    } else {
      message.error(res.data.message || '登录失败')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
#userLoginPage {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 24px;
}

.login-wrapper {
  width: 100%;
  max-width: 420px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-left: 4px;
}

.brand-logo {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.brand-text {
  color: #fff;
}

.brand-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
  letter-spacing: 0.5px;
}

.brand-subtitle {
  font-size: 13px;
  margin: 4px 0 0;
  opacity: 0.85;
}

.login-card {
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);
  overflow: hidden;
}

:deep(.login-card .ant-card-body) {
  padding: 36px 32px 28px;
}

.form-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 24px;
}

.input-icon {
  color: #9ca3af;
}

.form-options {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 16px;
}

.form-footer {
  margin-top: 20px;
  text-align: center;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.register-link {
  color: #667eea;
  font-size: 14px;
  text-decoration: none;
  transition: color 0.2s;
}

.register-link:hover {
  color: #764ba2;
  text-decoration: underline;
}

/* 输入框聚焦时边框/阴影更明显 */
:deep(.ant-input-affix-wrapper:hover) {
  border-color: #667eea;
}

:deep(.ant-input-affix-wrapper-focused) {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.15);
}

/* 隐藏浏览器自动填充的黄色背景 */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus {
  -webkit-box-shadow: 0 0 0 1000px white inset;
  transition: background-color 5000s ease-in-out 0s;
}

/* 主按钮悬浮加深 */
:deep(.ant-btn-primary:hover) {
  background: #5568d3;
}
</style>
