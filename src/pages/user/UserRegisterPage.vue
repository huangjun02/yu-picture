<template>
  <div id="userRegisterPage">
    <a-card title="用户注册" class="register-card">
      <a-form
        name="registerForm"
        :model="formState"
        layout="vertical"
        autocomplete="off"
        @finish="handleSubmit"
        @finish-failed="onFinishFailed"
      >
        <a-form-item
          label="账号"
          name="userAccount"
          :rules="[
            { required: true, message: '请输入账号' },
            { min: 4, message: '账号至少 4 个字符' },
          ]"
        >
          <a-input
            v-model:value="formState.userAccount"
            placeholder="请输入账号（至少 4 个字符）"
            autocomplete="off"
          >
            <template #prefix><UserOutlined /></template>
          </a-input>
        </a-form-item>

        <a-form-item
          label="密码"
          name="userPassword"
          :rules="[
            { required: true, message: '请输入密码' },
            { min: 8, message: '密码至少 8 个字符' },
          ]"
        >
          <a-input-password
            v-model:value="formState.userPassword"
            placeholder="请输入密码（至少 8 个字符）"
            autocomplete="new-password"
          >
            <template #prefix><LockOutlined /></template>
          </a-input-password>
        </a-form-item>

        <a-form-item
          label="确认密码"
          name="checkPassword"
          :rules="[{ required: true, message: '请确认密码' }]"
        >
          <a-input-password
            v-model:value="formState.checkPassword"
            placeholder="请再次输入密码"
            autocomplete="new-password"
          >
            <template #prefix><LockOutlined /></template>
          </a-input-password>
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" block :loading="loading">
            注册
          </a-button>
        </a-form-item>

        <a-form-item>
          <router-link to="/user/login" class="login-link">
            已有账号？立即登录
          </router-link>
        </a-form-item>
      </a-form>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { userRegisterUsingPost } from '@/api/userController'

interface FormState {
  userAccount: string
  userPassword: string
  checkPassword: string
}

const router = useRouter()
const loading = ref(false)

const formState = reactive<FormState>({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
})

const handleSubmit = async (values: FormState) => {
  loading.value = true
  try {
    // 提交完整表单（含 checkPassword），由后端校验密码一致性与参数合法性
    const res = await userRegisterUsingPost(values)
    if (res.data.code === 0 && res.data.data) {
      message.success('注册成功')
      setTimeout(() => {
        router.push({ path: '/user/login', replace: true })
      }, 1500)
    } else {
      message.error('注册失败，' + (res.data.message ?? ''))
    }
  } finally {
    loading.value = false
  }
}

const onFinishFailed = () => {
  message.error('请填写完整信息')
}
</script>

<style scoped>
#userRegisterPage {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f0f2f5;
}

.register-card {
  width: 360px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.login-link {
  display: block;
  text-align: center;
}
</style>
