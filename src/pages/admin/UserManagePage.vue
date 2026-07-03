<template>
  <div id="userManagePage">
    <a-card title="用户管理">
      <!-- 搜索栏 -->
      <a-form layout="inline" class="search-form">
        <a-form-item label="账号">
          <a-input v-model:value="searchParams.userAccount" placeholder="请输入账号" allow-clear />
        </a-form-item>
        <a-form-item label="用户名">
          <a-input v-model:value="searchParams.userName" placeholder="请输入用户名" allow-clear />
        </a-form-item>
        <a-form-item>
          <a-button type="primary" @click="onSearch">搜索</a-button>
          <a-button style="margin-left: 8px" @click="onReset">重置</a-button>
          <a-button type="primary" style="margin-left: 8px" @click="openAddModal">
            <template #icon><PlusOutlined /></template>
            添加用户
          </a-button>
        </a-form-item>
      </a-form>

      <!-- 用户表格 -->
      <a-table
        :columns="columns"
        :data-source="userList"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        @change="onTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'userAvatar'">
            <a-avatar :src="record.userAvatar" />
          </template>
          <template v-else-if="column.key === 'userRole'">
            <a-tag :color="record.userRole === 'admin' ? 'red' : 'blue'">
              {{ record.userRole === 'admin' ? '管理员' : '普通用户' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'createTime'">
            {{ formatDate(record.createTime) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" danger size="small" @click="onDelete(record)">
              删除
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 添加用户弹窗 -->
    <a-modal
      v-model:open="addModalOpen"
      title="添加用户"
      :confirm-loading="addLoading"
      ok-text="确认添加"
      cancel-text="取消"
      @ok="onAddSubmit"
      @cancel="resetAddForm"
    >
      <a-form
        ref="addFormRef"
        :model="addForm"
        layout="vertical"
        :rules="addFormRules"
      >
        <a-form-item label="账号" name="userAccount">
          <a-input v-model:value="addForm.userAccount" placeholder="请输入账号" />
        </a-form-item>
        <a-form-item label="用户名" name="userName">
          <a-input v-model:value="addForm.userName" placeholder="请输入用户名" />
        </a-form-item>
        <a-form-item label="头像 URL" name="userAvatar">
          <a-input v-model:value="addForm.userAvatar" placeholder="请输入头像 URL（可选）" />
        </a-form-item>
        <a-form-item label="用户简介" name="userProfile">
          <a-textarea
            v-model:value="addForm.userProfile"
            placeholder="请输入用户简介（可选）"
            :rows="3"
          />
        </a-form-item>
        <a-form-item label="角色" name="userRole">
          <a-select v-model:value="addForm.userRole" placeholder="请选择角色">
            <a-select-option value="user">普通用户</a-select-option>
            <a-select-option value="admin">管理员</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue'
import { Modal, message, type FormInstance } from 'ant-design-vue'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons-vue'
import {
  addUserUsingPost,
  deleteUserUsingPost,
  listUserVoByPageUsingPost,
} from '@/api/userController'

// ---------- 表格相关 ----------

const loading = ref(false)
const userList = ref<API.UserVO[]>([])

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '账号', dataIndex: 'userAccount', key: 'userAccount' },
  { title: '用户名', dataIndex: 'userName', key: 'userName' },
  { title: '头像', dataIndex: 'userAvatar', key: 'userAvatar', width: 80 },
  { title: '角色', dataIndex: 'userRole', key: 'userRole', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 100 },
]

const searchParams = reactive<API.UserQueryRequest>({
  userAccount: '',
  userName: '',
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'descend',
})

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`,
})

const fetchUserList = async () => {
  loading.value = true
  try {
    const res = await listUserVoByPageUsingPost(searchParams)
    if (res.data.code === 0 && res.data.data) {
      const { records, total } = res.data.data
      userList.value = records || []
      pagination.total = total || 0
    }
  } finally {
    loading.value = false
  }
}

const onSearch = () => {
  searchParams.current = 1
  pagination.current = 1
  fetchUserList()
}

const onReset = () => {
  searchParams.userAccount = ''
  searchParams.userName = ''
  searchParams.current = 1
  pagination.current = 1
  fetchUserList()
}

const onTableChange = (pag: { current: number; pageSize: number }) => {
  searchParams.current = pag.current
  searchParams.pageSize = pag.pageSize
  pagination.current = pag.current
  pagination.pageSize = pag.pageSize
  fetchUserList()
}

const onDelete = (record: API.UserVO) => {
  Modal.confirm({
    title: '确认删除',
    icon: () => h(ExclamationCircleOutlined),
    content: `确定要删除用户「${record.userName}」吗？删除后不可恢复。`,
    okText: '确认删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      const res = await deleteUserUsingPost({ id: record.id })
      if (res.data.code === 0) {
        message.success('删除成功')
        fetchUserList()
      } else {
        message.error(res.data.message || '删除失败')
      }
    },
  })
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

// ---------- 添加用户相关 ----------

const addModalOpen = ref(false)
const addLoading = ref(false)
const addFormRef = ref<FormInstance>()

const addForm = reactive<API.UserAddRequest>({
  userAccount: '',
  userName: '',
  userAvatar: '',
  userProfile: '',
  userRole: 'user',
})

const addFormRules = {
  userAccount: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  userName: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  userRole: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

const openAddModal = () => {
  resetAddForm()
  addModalOpen.value = true
}

const resetAddForm = () => {
  addForm.userAccount = ''
  addForm.userName = ''
  addForm.userAvatar = ''
  addForm.userProfile = ''
  addForm.userRole = 'user'
  addFormRef.value?.clearValidate()
}

const onAddSubmit = () => {
  addFormRef.value
    ?.validate()
    .then(async () => {
      addLoading.value = true
      try {
        const res = await addUserUsingPost(addForm)
        if (res.data.code === 0) {
          message.success('添加用户成功')
          addModalOpen.value = false
          fetchUserList()
        } else {
          message.error(res.data.message || '添加失败')
        }
      } finally {
        addLoading.value = false
      }
    })
    .catch(() => {
      // 校验未通过，弹窗保持打开
    })
}

onMounted(() => {
  fetchUserList()
})
</script>

<style scoped>
.search-form {
  margin-bottom: 16px;
}
</style>
