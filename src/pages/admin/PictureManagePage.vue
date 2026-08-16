<template>
  <div id="pictureManagePage">
    <a-card title="图片管理">
      <template #extra>
        <a-button type="primary" danger @click="router.push('/admin/pictureBatchUpload')">
          <template #icon><CloudDownloadOutlined /></template>
          批量抓取
        </a-button>
      </template>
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
        <a-form-item label="审核状态">
          <a-select v-model:value="searchParams.reviewStatus" placeholder="全部状态" allow-clear style="width: 140px">
            <a-select-option :value="0">待审核</a-select-option>
            <a-select-option :value="1">已通过</a-select-option>
            <a-select-option :value="2">已拒绝</a-select-option>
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
              <a-tag v-for="tag in tagsOf(record)" :key="tag" color="blue" size="small">{{ tag }}</a-tag>
              <span v-if="tagsOf(record).length === 0">-</span>
            </div>
          </template>
          <template v-else-if="column.key === 'picInfo'">
            <div class="pic-info">
              <span>{{ record.picWidth }}x{{ record.picHeight }}</span>
              <span>{{ record.picFormat?.toUpperCase() }}</span>
              <span>{{ formatSize(record.picSize) }}</span>
            </div>
          </template>
          <template v-else-if="column.key === 'userId'">
            {{ record.userId ?? '-' }}
          </template>
          <template v-else-if="column.key === 'reviewStatus'">
            <a-tag :color="reviewStatusColor(record.reviewStatus)">{{ reviewStatusText(record.reviewStatus) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'reviewMessage'">
            <a-tooltip v-if="record.reviewMessage" :title="record.reviewMessage">
              <span class="review-msg">{{ record.reviewMessage }}</span>
            </a-tooltip>
            <span v-else>-</span>
          </template>
          <template v-else-if="column.key === 'createTime'">
            {{ formatDate(record.createTime) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="onDetail(record)">详情</a-button>
              <a-button type="link" size="small" @click="onEdit(record)">编辑</a-button>
              <a-button type="link" danger size="small" @click="onDelete(record)">删除</a-button>
              <a-button type="link" size="small" @click="openReview(record)">审核</a-button>
            </a-space>
          </template>
        </template>
      </a-table>

      <a-modal
        v-model:open="reviewModal.visible"
        title="审核图片"
        :confirm-loading="reviewModal.submitting"
        @ok="submitReview"
        @cancel="closeReview"
      >
        <p class="review-target">图片：{{ reviewModal.record?.name || '未命名' }}</p>
        <a-form layout="vertical">
          <a-form-item label="审核结果" required>
            <a-radio-group v-model:value="reviewModal.status">
              <a-radio :value="1">通过</a-radio>
              <a-radio :value="2">拒绝</a-radio>
            </a-radio-group>
          </a-form-item>
          <a-form-item label="审核意见">
            <a-textarea
              v-model:value="reviewModal.message"
              :rows="3"
              :maxlength="200"
              show-count
              placeholder="可填写通过或拒绝的具体原因（可选）"
            />
          </a-form-item>
        </a-form>
      </a-modal>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { CloudDownloadOutlined, ExclamationCircleOutlined } from '@ant-design/icons-vue'
import {
  deletePictureUsingPost,
  doPictureReviewUsingPost,
  listPictureByPageUsingPost,
  listPictureTagCategoryUsingGet,
} from '@/api/pictureController'

const router = useRouter()
const loading = ref(false)
const pictureList = ref<any[]>([])

const columns = [
  { title: '图片', key: 'url', width: 140 },
  { title: '名称', dataIndex: 'name', key: 'name', ellipsis: true, width: 160 },
  { title: '分类', dataIndex: 'category', key: 'category', width: 100 },
  { title: '标签', key: 'tags', width: 180 },
  { title: '规格', key: 'picInfo', width: 130 },
  { title: '上传者ID', key: 'userId', width: 100 },
  { title: '审核状态', key: 'reviewStatus', width: 100 },
  { title: '审核信息', key: 'reviewMessage', ellipsis: true, width: 160 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 220 },
]

const searchParams = reactive<API.PictureQueryRequest>({
  searchText: '',
  category: undefined,
  tags: undefined,
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'descend',
  reviewStatus: undefined,
})

const pagination = reactive({ current: 1, pageSize: 10, total: 0, showSizeChanger: true, showTotal: (t: number) => '共 ' + t + ' 条' })
const categoryOptions = ref<string[]>([])
const tagOptions = ref<{ label: string; value: string }[]>([])
const reviewModal = reactive({
  visible: false,
  record: null as API.Picture | null,
  status: 1 as number,
  message: '',
  submitting: false,
})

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
    const res = await listPictureByPageUsingPost(params)
    if (res.data.code === 0 && res.data.data) {
      pictureList.value = (res.data.data.records || []).map((r: any) => ({ ...r, id: String(r.id || '') }))
      pagination.total = res.data.data.total || 0
    }
  } finally { loading.value = false }
}

const onSearch = () => { searchParams.current = 1; pagination.current = 1; fetchList() }
const onReset = () => { searchParams.searchText = ''; searchParams.category = undefined; searchParams.tags = undefined; searchParams.reviewStatus = undefined; searchParams.current = 1; pagination.current = 1; fetchList() }
const onTableChange = (pag: { current: number; pageSize: number }) => { searchParams.current = pag.current; searchParams.pageSize = pag.pageSize; pagination.current = pag.current; pagination.pageSize = pag.pageSize; fetchList() }

const onDetail = (record: any) => { window.open('/picture/detail?id=' + String(record.id), '_blank') }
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

function openReview(record: any) {
  reviewModal.record = record
  reviewModal.status = record.reviewStatus === 1 ? 2 : 1
  reviewModal.message = ''
  reviewModal.visible = true
}

function closeReview() {
  reviewModal.visible = false
}

async function submitReview() {
  const record = reviewModal.record
  if (!record) return
  reviewModal.submitting = true
  try {
    const res = await doPictureReviewUsingPost({
      id: String(record.id),
      reviewStatus: reviewModal.status,
      reviewMessage: reviewModal.message.trim() || undefined,
    } as any)
    if (res.data.code === 0) {
      message.success('审核成功')
      reviewModal.visible = false
      fetchList()
    } else {
      message.error(res.data.message || '审核失败')
    }
  } catch (e) {
    console.error(e)
    message.error('审核失败')
  } finally {
    reviewModal.submitting = false
  }
}

function reviewStatusText(status?: number): string {
  if (status === 0) return '待审核'
  if (status === 1) return '已通过'
  if (status === 2) return '已拒绝'
  return '未知'
}

function reviewStatusColor(status?: number): string {
  if (status === 0) return 'orange'
  if (status === 1) return 'green'
  if (status === 2) return 'red'
  return 'default'
}

function tagsOf(record: any): string[] {
  if (Array.isArray(record.tags)) return record.tags
  if (typeof record.tags === 'string' && record.tags) {
    try {
      const parsed = JSON.parse(record.tags)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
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
.review-msg { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.review-target { font-weight: 500; color: #333; }
</style>
