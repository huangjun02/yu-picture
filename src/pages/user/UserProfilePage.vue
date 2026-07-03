<template>
  <div id="userProfilePage">
    <div class="profile-container">
      <!-- ================= 顶部资料卡 ================= -->
      <div class="profile-header card-hover">
        <div class="header-bg" />
        <div class="header-body">
          <a-avatar :src="demoUser.avatar" :size="96" class="avatar">
            <template #icon><UserOutlined /></template>
          </a-avatar>
          <div class="user-meta">
            <div class="user-title">
              <h1 class="user-name">{{ demoUser.userName }}</h1>
              <a-tag :color="demoUser.role === 'admin' ? 'red' : 'blue'" class="role-tag">
                {{ demoUser.role === 'admin' ? '管理员' : '普通用户' }}
              </a-tag>
            </div>
            <p class="user-account">@{{ demoUser.account }}</p>
            <p class="user-bio">{{ demoUser.bio || '这位用户很懒，还没有写简介~' }}</p>
          </div>
          <a-button type="primary" :icon="h(EditOutlined)" @click="editing = !editing">
            {{ editing ? '取消编辑' : '编辑资料' }}
          </a-button>
        </div>

        <a-row :gutter="24" class="user-stats">
          <a-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ demoUser.stats.pictures }}</div>
              <div class="stat-label">上传图片</div>
            </div>
          </a-col>
          <a-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ demoUser.stats.space }}</div>
              <div class="stat-label">占用空间</div>
            </div>
          </a-col>
          <a-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ demoUser.stats.joinDays }}</div>
              <div class="stat-label">加入天数</div>
            </div>
          </a-col>
          <a-col :span="6">
            <div class="stat-item">
              <div class="stat-value">{{ demoUser.stats.lastLogin }}</div>
              <div class="stat-label">上次登录</div>
            </div>
          </a-col>
        </a-row>
      </div>

      <!-- ================= 中部双栏 ================= -->
      <a-row :gutter="24" class="profile-body">
        <!-- 左：编辑表单 -->
        <a-col :xs="24" :md="16">
          <a-card class="card-hover" :title="editing ? '编辑资料' : '个人信息'">
            <!-- 展示态 -->
            <a-descriptions v-if="!editing" :column="1" bordered size="middle">
              <a-descriptions-item label="用户 ID">{{ demoUser.id }}</a-descriptions-item>
              <a-descriptions-item label="账号">{{ demoUser.account }}</a-descriptions-item>
              <a-descriptions-item label="用户名">{{ demoUser.userName }}</a-descriptions-item>
              <a-descriptions-item label="头像 URL">
                <a-typography-paragraph
                  :ellipsis="{ tooltip: demoUser.avatar }"
                  :content="demoUser.avatar || '未设置'"
                  style="margin-bottom: 0"
                />
              </a-descriptions-item>
              <a-descriptions-item label="简介">{{ demoUser.bio || '未填写' }}</a-descriptions-item>
              <a-descriptions-item label="角色">
                <a-tag :color="demoUser.role === 'admin' ? 'red' : 'blue'">
                  {{ demoUser.role === 'admin' ? '管理员' : '普通用户' }}
                </a-tag>
              </a-descriptions-item>
              <a-descriptions-item label="注册时间">{{ demoUser.joinTime }}</a-descriptions-item>
            </a-descriptions>

            <!-- 编辑态 -->
            <a-form
              v-else
              ref="formRef"
              :model="formState"
              layout="vertical"
              :rules="formRules"
              @finish="onSubmit"
            >
              <a-form-item label="用户名" name="userName">
                <a-input v-model:value="formState.userName" placeholder="请输入用户名" />
              </a-form-item>

              <a-form-item label="头像 URL" name="userAvatar">
                <a-input v-model:value="formState.userAvatar" placeholder="请输入头像 URL（可选）" />
                <avatar-preview :src="formState.userAvatar" />
              </a-form-item>

              <a-form-item label="用户简介" name="userProfile">
                <a-textarea
                  v-model:value="formState.userProfile"
                  placeholder="介绍一下你自己吧~"
                  :rows="4"
                  show-count
                  :maxlength="200"
                />
              </a-form-item>

              <div class="form-actions">
                <a-popconfirm
                  title="确定要重置吗？所有未保存的修改都会丢失。"
                  ok-text="重置"
                  cancel-text="取消"
                  @confirm="resetForm"
                >
                  <a-button>重置</a-button>
                </a-popconfirm>
                <a-button type="primary" html-type="submit" :loading="saving">保存修改</a-button>
              </div>
            </a-form>
          </a-card>
        </a-col>

        <!-- 右：操作日志 / 占位其他内容 -->
        <a-col :xs="24" :md="8" style="margin-bottom: 24px">
          <a-card title="最近动态" class="card-hover">
            <a-timeline>
              <a-timeline-item v-for="(item, idx) in demoUser.timeline" :key="idx" :color="item.color">
                <p class="timeline-title">{{ item.title }}</p>
                <p class="timeline-time">{{ item.time }}</p>
              </a-timeline-item>
            </a-timeline>
          </a-card>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue'
import { EditOutlined, UserOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { FormInstance } from 'ant-design-vue'

interface DemoUser {
  id: number
  account: string
  userName: string
  role: 'admin' | 'user'
  avatar: string
  bio: string
  joinTime: string
  stats: {
    pictures: number
    space: string
    joinDays: number
    lastLogin: string
  }
  timeline: { title: string; time: string; color: string }[]
}

const demoUser = ref<DemoUser>({
  id: 10001,
  account: 'yupi_admin',
  userName: '鱼皮',
  role: 'admin',
  avatar: 'https://api.dicebear.com/7.x/thumbs/svg?seed=yupi',
  bio: '鱼皮云图库创始人，热爱编程与分享，专注于图片管理与智能处理方向的全栈开发者。',
  joinTime: '2026-06-01 10:23:36',
  stats: {
    pictures: 1024,
    space: '2.4 GB',
    joinDays: 32,
    lastLogin: '今天',
  },
  timeline: [
    { title: '更新了用户名', time: '今天 10:30', color: 'blue' },
    { title: '上传了 12 张新图片', time: '昨天 18:42', color: 'green' },
    { title: '加入了「设计团队」空间', time: '3 天前', color: 'gray' },
    { title: '注册账号', time: '32 天前', color: 'gray' },
  ],
})

interface ProfileForm {
  userName: string
  userAvatar: string
  userProfile: string
}

const formState = reactive<ProfileForm>({
  userName: '',
  userAvatar: '',
  userProfile: '',
})

const formRules = {
  userName: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
}

const editing = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()

const syncForm = () => {
  formState.userName = demoUser.value.userName
  formState.userAvatar = demoUser.value.avatar
  formState.userProfile = demoUser.value.bio
}

const resetForm = () => {
  syncForm()
  formRef.value?.clearValidate()
  message.info('表单已重置')
}

const onSubmit = async () => {
  saving.value = true
  // 模拟 600ms 保存
  await new Promise((r) => setTimeout(r, 600))
  demoUser.value.userName = formState.userName.trim() || demoUser.value.userName
  demoUser.value.avatar = formState.userAvatar
  demoUser.value.bio = formState.userProfile
  demoUser.value.timeline.unshift({
    title: '更新了个人资料',
    time: '刚刚',
    color: 'blue',
  })
  saving.value = false
  editing.value = false
  message.success('修改成功（demo）')
}

onMounted(syncForm)
</script>

<style scoped>
#userProfilePage {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px 16px 48px;
}

.profile-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card-hover {
  border-radius: 14px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  transition: box-shadow 0.25s;
}

.card-hover:hover {
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.1);
}

/* ---------- 资料卡 ---------- */

.profile-header {
  position: relative;
  background: #fff;
}

.header-bg {
  height: 140px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header-body {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 24px;
  margin-top: -48px;
  padding: 0 32px 24px;
}

.avatar {
  border: 4px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  background: #1677ff;
  flex-shrink: 0;
}

.user-meta {
  flex: 1;
  padding-bottom: 4px;
}

.user-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.user-name {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  color: #1f2937;
}

.role-tag {
  font-size: 12px;
}

.user-account {
  color: #6b7280;
  margin: 0 0 6px;
  font-size: 14px;
}

.user-bio {
  color: #4b5563;
  margin: 0;
  max-width: 600px;
  font-size: 14px;
  line-height: 1.5;
}

/* ---------- 统计条 ---------- */

.user-stats {
  padding: 20px 32px;
  border-top: 1px solid #f3f4f6;
  background: #fafafa;
}

.stat-item {
  text-align: center;
  padding: 8px 0;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

/* ---------- 下部分 ---------- */

.profile-body {
  margin-top: 0;
}

.avatar-preview {
  margin-top: 12px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 12px;
}

.timeline-title {
  margin: 0;
  font-size: 14px;
  color: #374151;
}

.timeline-time {
  margin: 4px 0 0;
  font-size: 12px;
  color: #9ca3af;
}

:deep(.ant-descriptions-item-label) {
  width: 110px;
  color: #6b7280;
}
</style>
