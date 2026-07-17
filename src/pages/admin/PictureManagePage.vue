<template>
  <div id="pictureManagePage">
    <a-card title="图片管理">
      <a-form layout="inline" class="search-form">
        <a-form-item label="关键词">
          <a-input v-model:value="searchParams.searchText" placeholder="名称/简介" allow-clear style="width: 200px" />
        </a-form-item>
        <a-form-item label="分类">
          <a-select v-model:value="searchParams.category" placeholder="全部分类" allow-clear style="width: 150px">
            <a-select-option v-for="item in categoryOptions" :key="item" :value="item">{{ item }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="标签">
          <a-select v-model:value="searchParams.tags" mode="multiple" placeholder="全部标签" allow-clear style="min-width: 200px; max-width: 400px">
            <a-select-option v-for="item in tagOptions" :key="item.value" :value="item.value">{{ item.label }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" @click="onSearch">搜索</a-button>
            <a-button @click="onReset">重置</a-button>
          </a-space>
        </a-form-item>
      </a-form>

      <a-table :columns="columns" :data-source="pictureList" :loading="loading" :pagination="pagination" row-key="id" @change="onTableChange">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'url'">
            <a-image :src="record.url" :width="120" />
          </template>
          <template v-else-if="column.key === 'category'">
            <a-tag v-if="record.category" color="green">{{ record.category }}</a-tag>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'tags'">
            <div class="tags-cell">
              <a-tag v-for="tag in (record.tags || [])" :key="tag" color="blue" size="small">{{ tag }}</a-tag>
              <span v-if="!record.tags || record.tags.length === 0">-</span>
            </div>
          </template>
          <template v-else-if="column.key === 'picInfo'">
            <div class="pic-info">
              <span>{{ record.picWidth }}x{{ record.picHeight }}</span>
              <span>{{ record.picFormat?.toUpperCase() }}</span>
              <span>{{ formatSize(record.picSize) }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'user'">
            <a-avatar :src="record.user?.userAvatar" :size="24" />
            <span class="user-name">{{ record.user?.userName || '-' }}</span>
          </template>
          <template v-else-if="column.key === 'createTime'">
            {{ formatDate(record.createTime) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="onEdit(record)">编辑</a-button>
              <a-button type="link" danger size="small" @click="onDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { ExclamationCircleOutlined } from '@ant-design/icons-vue'
import { deletePictureUsingPost, listPictureTagCategoryUsingGet, listPictureVoByPageUsingPost } from '@/api/pictureController'

const router = useRouter()
const loading = ref(false)
const pictureList = ref<any[]>([])

const columns = [
  { title: '图片', key: 'url', width: 140 },
  { title: '名称', dataIndex: 'name', key: 'name', ellipsis: true, width: 160 },
  { title: '分类', dataIndex: 'category', key: 'category', width: 100 },
  { title: '标签', key: 'tags', width: 180 },
  { title: '规格', key: 'picInfo', width: 130 },
  { title: '上传者', key: 'user', width: 120 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120 },
]

const searchParams = reactive<API.PictureQueryRequest>({
  searchText: '',
  category: undefined,
  tags: undefined,
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'descend',
})

const pagination = reactive({ current: 1, pageSize: 10, total: 0, showSizeChanger: true, showTotal: (t: number) => '共 ' + t + ' 条' })
const categoryOptions = ref<string[]>([])
const tagOptions = ref<{ label: string; value: string }[]>([])

async function loadTagCategory() {
  try {
    const res = await listPictureTagCategoryUsingGet()
    if (res.data.code === 0 && res.data.data) {
      categoryOptions.value = res.data.data.categoryList ?? []
      tagOptions.value = (res.data.data.tagList ?? []).map((t) => ({ label: t, value: t }))
    }
  } catch (e) { console.error(e) }
}

async function fetchList() {
  loading.value = true
  try {
    const params = { ...searchParams }
    if (!params.searchText?.trim()) params.searchText = undefined
    if (!params.category) params.category = undefined
    if (!params.tags || params.tags.length === 0) params.tags = undefined
    const res = await listPictureVoByPageUsingPost(params)
    if (res.data.code === 0 && res.data.data) {
      pictureList.value = (res.data.data.records || []).map((r: any) => ({ ...r, id: String(r.id || '') }))
      pagination.total = res.data.data.total || 0
    }
  } finally { loading.value = false }
}

const onSearch = () => { searchParams.current = 1; pagination.current = 1; fetchList() }
const onReset = () => { searchParams.searchText = ''; searchParams.category = undefined; searchParams.tags = undefined; searchParams.current = 1; pagination.current = 1; fetchList() }
const onTableChange = (pag: { current: number; pageSize: number }) => { searchParams.current = pag.current; searchParams.pageSize = pag.pageSize; pagination.current = pag.current; pagination.pageSize = pag.pageSize; fetchList() }

const onEdit = (record: any) => { window.location.assign('/picture/edit?id=' + String(record.id)) }

const onDelete = (record: any) => {
  Modal.confirm({
    title: '确认删除',
    icon: () => h(ExclamationCircleOutlined),
    content: '确定删除图片「' + (record.name || '') + '」吗？',
    okText: '确认删除', okType: 'danger', cancelText: '取消',
    onOk: async () => {
      const res = await deletePictureUsingPost({ id: String(record.id) } as any)
      if (res.data.code === 0) { message.success('删除成功'); fetchList() }
      else message.error(res.data.message || '删除失败')
    },
  })
}

function formatSize(b?: number): string {
  if (!b) return '-'
  if (b < 1024) return b + ' B'
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'
  return (b / 1048576).toFixed(2) + ' MB'
}

function formatDate(d?: string) { return d ? new Date(d).toLocaleString('zh-CN') : '-' }

onMounted(() => { loadTagCategory(); fetchList() })
</script>

<style scoped>
.search-form { margin-bottom: 16px; }
.tags-cell { display: flex; flex-wrap: wrap; gap: 4px; }
.pic-info { display: flex; flex-direction: column; gap: 2px; font-size: 12px; color: #666; line-height: 1.4; }
.user-name { margin-left: 8px; vertical-align: middle; }
</style>