<template>
  <div class="global-header">
    <a-row align="middle" :wrap="false" style="width: 100%; height: 64px">
      <a-col flex="160px">
        <RouterLink to="/" class="title-bar">
          <img class="logo" :src="logoUrl" alt="logo" />
          <span class="title">鱼皮云图库</span>
        </RouterLink>
      </a-col>
      <a-col flex="auto">
        <a-menu v-model:selectedKeys="current" mode="horizontal" @click="doMenuClick">
          <a-menu-item key="/">
            <template #icon><HomeOutlined /></template>
            首页
          </a-menu-item>
          <a-menu-item v-if="isLoggedIn" key="/picture/upload">
            <template #icon><PictureOutlined /></template>
            创建图片
          </a-menu-item>
          <a-menu-item v-if="isAdmin" key="/admin/pictureManage">
            <template #icon><FileImageOutlined /></template>
            图片管理
          </a-menu-item>
          <a-menu-item v-if="isAdmin" key="/admin/userManage">
            <template #icon><TeamOutlined /></template>
            用户管理
          </a-menu-item>
        </a-menu>
      </a-col>
      <a-col flex="200px" class="right-col">
        <a-dropdown v-if="loginUserStore.loginUser.id" trigger='["click"]'>
          <div class="user-info">
            <a-avatar :src="loginUserStore.loginUser.userAvatar" :size="28" class="avatar">
              <template #icon><UserOutlined /></template>
            </a-avatar>
            <span class="name">{{ loginUserStore.loginUser.userName }}</span>
            <DownOutlined />
          </div>
          <template #overlay>
            <a-menu>
              <a-menu-item key="profile" @click="goProfile">
                <template #icon><IdcardOutlined /></template>
                个人主页
              </a-menu-item>
              <a-menu-divider />
              <a-menu-item key="logout" @click="handleLogout">退出登录</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
        <a-button v-else type="primary" href="/user/login">登录</a-button>
      </a-col>
    </a-row>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from "vue"
import { useRouter, useRoute } from "vue-router"
import {
  HomeOutlined, UserOutlined, DownOutlined, TeamOutlined,
  IdcardOutlined, PictureOutlined, FileImageOutlined,
} from "@ant-design/icons-vue"
import logoUrl from "@/assets/logo.png"
import { useLoginUserStore } from "@/stores/loginUser"
import { userLogoutUsingPost } from "@/api/userController"

const router = useRouter()
const route = useRoute()
const current = ref<string[]>([route.path])
const loginUserStore = useLoginUserStore()

const isLoggedIn = computed(() => !!loginUserStore.loginUser.id)
const isAdmin = computed(() => isLoggedIn.value && loginUserStore.loginUser.userRole === "admin")

router.afterEach((to) => { current.value = [to.path] })

/** 菜单跳转使用 location.assign 确保导航一定生效 */
function doMenuClick({ key }: { key: string }) {
  if (!key) return
  window.location.assign(key)
}

const goProfile = () => { window.location.assign("/user/profile") }

const handleLogout = async () => {
  try { await userLogoutUsingPost() } catch { /* ignore */ }
  finally {
    loginUserStore.setLoginUser({ userName: "未登录" })
    localStorage.removeItem("login-account")
    window.location.assign("/")
  }
}
</script>

<style scoped>
.global-header { width: 100%; }
.title-bar { display: flex; align-items: center; gap: 10px; text-decoration: none; height: 64px; padding-left: 24px; }
.logo { width: 28px; height: 28px; }
.title { font-size: 18px; font-weight: bold; color: #333; white-space: nowrap; }
.right-col { display: flex; align-items: center; justify-content: flex-end; padding-right: 24px; }
.user-info { display: inline-flex; align-items: center; gap: 8px; height: 64px; padding: 0 12px; color: #333; font-size: 14px; white-space: nowrap; cursor: pointer; border-radius: 6px; transition: background 0.15s; }
.user-info:hover { background: rgba(0, 0, 0, 0.04); }
.avatar { flex-shrink: 0; background: #1677ff; }
.name { max-width: 96px; overflow: hidden; text-overflow: ellipsis; }
</style>