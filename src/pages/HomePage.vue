<template>
  <div class="home-page">
    <!-- Hero 搜索区 -->
    <div class="hero-section">
      <h1 class="hero-title">发现精彩图片</h1>
      <p class="hero-subtitle">探索海量高质量图片资源</p>
      <div class="search-wrapper">
        <a-input-search
          v-model:value="searchText"
          placeholder="搜索图片名称、简介..."
          enter-button
          size="large"
          class="search-input"
          @search="onSearch"
        >
          <template #enterButton>
            <a-button type="primary" size="large">
              <SearchOutlined /> 搜索图片
            </a-button>
          </template>
        </a-input-search>
      </div>
    </div>

    <!-- 筛选面板 -->
    <div class="filter-panel">
      <!-- 标签 -->
      <div class="filter-block">
        <span class="filter-label">标签</span>
        <div class="tag-pills">
          <a-checkable-tag
            :checked="activeTag === ''"
            @change="() => onTagClick('')"
          >全部</a-checkable-tag>
          <a-checkable-tag
            v-for="tag in tagList"
            :key="tag"
            :checked="activeTag === tag"
            @change="() => onTagClick(tag)"
          >{{ tag }}</a-checkable-tag>
        </div>
      </div>

      <a-divider style="margin: 12px 0" />

      <!-- 分类 + 排序 + 时间 -->
      <div class="filter-controls">
        <a-select
          v-model:value="selectedCategory"
          placeholder="选择分类"
          allow-clear
          class="filter-select"
          :dropdown-match-select-width="true"
          :options="categoryOptions"
          @change="onFilterChange"
        />
        <div class="filter-group">
          <span class="filter-label-mini">排序</span>
          <a-segmented v-model:value="sortType" :options="sortOptions" @change="onFilterChange" />
        </div>
        <div class="filter-group">
          <span class="filter-label-mini">时间</span>
          <a-segmented v-model:value="timeRange" :options="timeOptions" @change="onFilterChange" />
        </div>
      </div>
    </div>

    <!-- 图片列表 -->
    <div v-if="loading" class="picture-grid">
      <div v-for="n in 12" :key="n" class="picture-card skeleton-card">
        <a-skeleton-image style="width: 100%; height: 180px" />
        <div style="padding: 12px">
          <a-skeleton active :title="true" :paragraph="{ rows: 1 }" />
        </div>
      </div>
    </div>
    <div v-else-if="pictureList.length === 0" class="empty-state">
      <a-empty description="暂无图片" />
    </div>
    <div v-else class="picture-grid">
      <div
        v-for="picture in pictureList"
        :key="picture.id"
        class="picture-card"
        @click="onCardClick(picture.id)"
      >
        <div class="pic-cover">
          <img :src="picture.url" :alt="picture.name" loading="lazy" />
          <div class="pic-overlay">
            <a-space>
              <a-button shape="circle" :icon="h(HeartOutlined)" class="overlay-btn" />
              <a-button shape="circle" :icon="h(EyeOutlined)" class="overlay-btn" />
            </a-space>
          </div>
          <span v-if="picture.category" class="pic-badge">{{ picture.category }}</span>
        </div>
        <div class="pic-info">
          <h4 class="pic-name">{{ picture.name }}</h4>
          <div class="pic-footer">
            <a-space :size="4" align="center">
              <a-avatar :src="picture.user?.userAvatar" :size="22" />
              <span class="user-name">{{ picture.user?.userName || '未知用户' }}</span>
            </a-space>
          </div>
          <div v-if="picture.tags?.length" class="pic-tags">
            <a-tag v-for="t in picture.tags.slice(0, 3)" :key="t" color="blue" class="mini-tag">{{ t }}</a-tag>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="total > pageSize" class="pagination-wrapper">
      <a-pagination
        v-model:current="currentPage"
        :total="total"
        :pageSize="pageSize"
        show-size-changer
        show-total="(total) => 共 ' + total + ' 张图片'"
        @change="onPageChange"
        @showSizeChange="onPageSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { HeartOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { listPictureVoByPageUsingPost, listPictureTagCategoryUsingGet } from '@/api/pictureController'

const searchText = ref('')
const activeTag = ref('')
const selectedCategory = ref<string | undefined>(undefined)
const sortType = ref('createTime')
const timeRange = ref('')
const tagList = ref<string[]>([])
const categoryOptions = ref<{ label: string; value: string }[]>([])

const sortOptions = [
  { label: '最多分享', value: 'createTime' },
  { label: '最多下载', value: 'editTime' },
  { label: '最多收藏', value: 'picSize' },
  { label: '最多喜欢', value: 'picWidth' },
]

const timeOptions = [
  { label: '全部', value: '' },
  { label: '三天', value: '3days' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '今年', value: 'year' },
]

const pictureList = ref<API.PictureVO[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)

const queryParams = reactive<API.PictureQueryRequest>({
  searchText: '',
  tags: [],
  category: undefined,
  sortField: 'createTime',
  sortOrder: 'descend',
  current: 1,
  pageSize: 12,
})

async function loadTagCategory() {
  try {
    const res = await listPictureTagCategoryUsingGet()
    if (res.data.code === 0 && res.data.data) {
      tagList.value = res.data.data.tagList ?? []
      categoryOptions.value = (res.data.data.categoryList ?? []).map((c) => ({ label: c, value: c }))
    }
  } catch (e) {
    console.error('加载标签分类失败', e)
  }
}

async function loadPictures() {
  loading.value = true
  try {
    queryParams.current = currentPage.value
    queryParams.pageSize = pageSize.value
    queryParams.searchText = searchText.value || undefined
    queryParams.category = selectedCategory.value
    queryParams.sortField = sortType.value
    queryParams.sortOrder = 'descend'
    queryParams.tags = activeTag.value ? [activeTag.value] : []
    const res = await listPictureVoByPageUsingPost(queryParams)
    if (res.data.code === 0 && res.data.data) {
      const records = res.data.data.records ?? []
      pictureList.value = filterByTimeRange(records)
      total.value = res.data.data.total ?? 0
    } else {
      message.error(res.data.message ?? '加载图片失败')
    }
  } catch (e) {
    console.error(e)
    message.error('加载图片失败')
  } finally {
    loading.value = false
  }
}

function filterByTimeRange(list: API.PictureVO[]): API.PictureVO[] {
  if (!timeRange.value) return list
  const now = Date.now()
  let ms = 0
  switch (timeRange.value) {
    case '3days': ms = 3 * 24 * 60 * 60 * 1000; break
    case 'week': ms = 7 * 24 * 60 * 60 * 1000; break
    case 'month': ms = 30 * 24 * 60 * 60 * 1000; break
    case 'year': ms = 365 * 24 * 60 * 60 * 1000; break
  }
  return list.filter((p) => {
    const t = p.createTime ? new Date(p.createTime).getTime() : 0
    return now - t <= ms
  })
}

function onSearch() {
  currentPage.value = 1
  loadPictures()
}

function onTagClick(tag: string) {
  activeTag.value = tag
  currentPage.value = 1
  loadPictures()
}

function onFilterChange() {
  currentPage.value = 1
  loadPictures()
}

function onPageChange(page: number) {
  currentPage.value = page
  loadPictures()
}

function onPageSizeChange(_current: number, size: number) {
  currentPage.value = 1
  pageSize.value = size
  loadPictures()
}

function onCardClick(id?: number) { if (id) window.open(`/picture/detail?id=${id}`, "_blank") }

onMounted(() => {
  loadTagCategory()
  loadPictures()
})
</script>

<style scoped>
.home-page {
  max-width: 1280px;
  margin: 0 auto;
  padding-bottom: 48px;
}

/* Hero */
.hero-section {
  text-align: center;
  padding: 48px 16px 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  margin-bottom: 24px;
}

.hero-title {
  color: #fff;
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 8px;
  letter-spacing: -0.5px;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.85);
  font-size: 16px;
  margin: 0 0 28px;
}

.search-wrapper {
  max-width: 600px;
  margin: 0 auto;
}

:deep(.search-input) {
  border-radius: 50px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
}

:deep(.search-input .ant-input) {
  border-radius: 50px 0 0 50px !important;
  padding-left: 20px;
}

:deep(.search-input .ant-input-group-addon) {
  border-radius: 0 50px 50px 0 !important;
}

:deep(.search-input .ant-btn) {
  border-radius: 0 50px 50px 0 !important;
  padding: 0 28px;
}

/* 筛选面板 */
.filter-panel {
  background: #fff;
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.filter-label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-right: 12px;
  white-space: nowrap;
}

.filter-label-mini {
  font-size: 12px;
  color: #888;
  margin-right: 8px;
  white-space: nowrap;
}

.tag-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.tag-pills :deep(.ant-tag) {
  border-radius: 20px;
  padding: 2px 14px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #e0e0e0;
  background: #fff;
}

.tag-pills :deep(.ant-tag-checkable-checked) {
  background: #667eea !important;
  border-color: #667eea !important;
  color: #fff !important;
}

.filter-controls {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.filter-select {
  min-width: 150px;
}

.filter-group {
  display: flex;
  align-items: center;
}

/* 图片网格 */
.picture-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 18px;
}

.picture-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.picture-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
}

.pic-cover {
  position: relative;
  width: 100%;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: #f5f5f5;
}

.pic-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}

.picture-card:hover .pic-cover img {
  transform: scale(1.06);
}

.pic-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
  opacity: 0;
  transition: opacity 0.25s ease;
}

.picture-card:hover .pic-overlay {
  opacity: 1;
}

.overlay-btn {
  background: rgba(255, 255, 255, 0.9) !important;
  border: none !important;
  color: #333 !important;
}

.overlay-btn:hover {
  background: #fff !important;
  color: #667eea !important;
}

.pic-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  backdrop-filter: blur(4px);
}

.pic-info {
  padding: 12px 14px;
}

.pic-name {
  font-size: 14px;
  font-weight: 500;
  color: #222;
  margin: 0 0 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pic-footer {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}

.user-name {
  font-size: 12px;
  color: #888;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pic-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.mini-tag {
  font-size: 11px;
  line-height: 18px;
  padding: 0 6px;
  border-radius: 4px;
}

/* 骨架屏 */
.skeleton-card {
  cursor: default;
  padding: 0;
}

.skeleton-card:hover {
  transform: none;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

/* 空状态 */
.empty-state {
  padding: 80px 0;
  text-align: center;
}

/* 分页 */
.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

@media (max-width: 640px) {
  .hero-section {
    padding: 32px 12px 24px;
    border-radius: 10px;
  }
  .hero-title {
    font-size: 24px;
  }
  .filter-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .filter-group {
    overflow-x: auto;
  }
}
</style>