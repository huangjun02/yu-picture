<template>
  <div class="picture-detail-page">
    <div v-if="picture" class="detail-layout">
      <!-- 左侧大图 -->
      <div class="image-column">
        <div class="image-frame">
          <a-image
            :src="picture.url"
            :alt="picture.name"
            :preview="{ maskClassName: 'preview-mask' }"
            class="hero-image"
            fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' fill='%23ccc'%3E%3Crect width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999' font-size='16'%3E暂无预览%3C/text%3E%3C/svg%3E"
          />
        </div>
      </div>

      <!-- 右侧信息 -->
      <div class="info-column">
        <div class="info-card">
          <!-- 标题 + 关注 -->
          <div class="card-header">
            <h1 class="pic-title">{{ picture.name || '未命名' }}</h1>
            <a-button type="primary" shape="round" class="follow-btn" @click="onFollow">
              <PlusOutlined /> 关注作者
            </a-button>
          </div>

          <!-- 作者信息 -->
          <div class="author-card">
            <a-avatar :src="picture.user?.userAvatar" :size="44" class="author-avatar" />
            <div class="author-info">
              <span class="author-name">{{ picture.user?.userName || '未知用户' }}</span>
              <span class="author-meta">发布于 {{ formatDate(picture.createTime) }}</span>
            </div>
          </div>

          <!-- 简介 -->
          <div class="desc-section">
            <div class="section-header">
              <InfoCircleOutlined class="section-icon" />
              <span>作品介绍</span>
            </div>
            <p class="desc-text">{{ picture.introduction || '这个人很懒，没有写简介...' }}</p>
          </div>

          <!-- 分类 / 标签 -->
          <div class="tag-section">
            <div class="section-header">
              <TagsOutlined class="section-icon" />
              <span>分类与标签</span>
            </div>
            <div class="tag-content">
              <a-tag v-if="picture.category" color="magenta" class="meta-tag">
                <AppstoreOutlined /> {{ picture.category }}
              </a-tag>
              <a-tag v-for="t in picture.tags" :key="t" color="geekblue" class="meta-tag">
                {{ t }}
              </a-tag>
              <span v-if="!picture.category && !picture.tags?.length" class="no-data">暂无标签</span>
            </div>
          </div>

          <!-- 元信息 -->
          <div class="meta-grid">
            <div class="meta-cell">
              <span class="cell-label">尺寸</span>
              <span class="cell-value">{{ picture.picWidth }} x {{ picture.picHeight }}</span>
            </div>
            <div class="meta-cell">
              <span class="cell-label">格式</span>
              <span class="cell-value">{{ picture.picFormat || '-' }}</span>
            </div>
            <div class="meta-cell">
              <span class="cell-label">大小</span>
              <span class="cell-value">{{ formatSize(picture.picSize) }}</span>
            </div>
            <div class="meta-cell">
              <span class="cell-label">比例</span>
              <span class="cell-value">{{ picture.picScale || '-' }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="action-area">
            <a-button type="primary" size="large" block class="download-btn" @click="onDownload">
              <DownloadOutlined /> 下载原图
            </a-button>
            <div class="tool-bar">
              <a-button :icon="h(HeartOutlined)" @click="onLike" class="tool-btn">收藏</a-button>
              <a-button :icon="h(ShareAltOutlined)" @click="onShare" class="tool-btn">分享</a-button>
              <a-button :icon="h(LikeOutlined)" @click="onLike" class="tool-btn">喜欢</a-button>
              <a-button :icon="h(FlagOutlined)" danger class="tool-btn">举报</a-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 相关推荐 -->
    <div class="recommend-section" v-if="relatedList.length > 0">
      <div class="recommend-header">
        <h2 class="recommend-title">相关推荐</h2>
        <span class="recommend-count">共 {{ relatedList.length }} 张</span>
      </div>
      <div class="masonry-grid">
        <div
          v-for="item in relatedList"
          :key="item.id"
          class="masonry-card"
          @click="goToDetail(item.id)"
        >
          <div class="masonry-img-wrap">
            <img :src="item.url" :alt="item.name" class="masonry-img" loading="lazy" />
            <div class="masonry-actions">
              <a-space>
                <a-button shape="circle" :icon="h(HeartOutlined)" size="small" class="action-icon" />
                <a-button shape="circle" :icon="h(EyeOutlined)" size="small" class="action-icon" />
              </a-space>
            </div>
            <span v-if="item.category" class="masonry-badge">{{ item.category }}</span>
          </div>
          <div class="masonry-info">
            <span class="masonry-name">{{ item.name || '未命名' }}</span>
            <a-space :size="4" align="center">
              <a-avatar :src="item.user?.userAvatar" :size="18" />
              <span class="masonry-user">{{ item.user?.userName || '未知' }}</span>
            </a-space>
          </div>
        </div>
      </div>
    </div>

    <!-- 评论 -->
    <div class="comment-section">
      <h3 class="comment-title"><MessageOutlined /> 评论</h3>
      <a-comment>
        <template #avatar>
          <a-avatar src="https://api.dicebear.com/7.x/adventurer/svg?seed=Felix" />
        </template>
        <template #content>
          <a-form-item>
            <a-textarea v-model:value="commentText" :rows="3" placeholder="说说你的看法..." :maxlength="200" show-count />
          </a-form-item>
          <a-form-item style="text-align: right">
            <a-button type="primary" :loading="submitting" @click="onSubmitComment">发表评论</a-button>
          </a-form-item>
        </template>
      </a-comment>
    </div>

    <!-- 加载状态 -->
    <div v-if="!picture" class="loading-wrap">
      <a-spin size="large" tip="加载中..." />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  DownloadOutlined, PlusOutlined, HeartOutlined, ShareAltOutlined,
  FlagOutlined, InfoCircleOutlined, TagsOutlined, AppstoreOutlined,
  LikeOutlined, MessageOutlined, EyeOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { getPictureVoByIdUsingGet, listPictureVoByPageUsingPost } from '@/api/pictureController'

const route = useRoute()

const picture = ref<API.PictureVO | null>(null)
const relatedList = ref<API.PictureVO[]>([])
const commentText = ref('')
const submitting = ref(false)

const pictureId = computed(() => String(route.query.id ?? ''))

async function loadPicture() {
  if (!pictureId.value || pictureId.value === '0') {
    message.error('无效的图片 ID')
    return
  }
  picture.value = null
  try {
    const res = await getPictureVoByIdUsingGet({ id: pictureId.value } as any)
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data
      loadRelated()
    } else {
      message.error(res.data.message ?? '图片不存在')
    }
  } catch (e) {
    console.error(e)
    message.error('加载图片失败')
  }
}

async function loadRelated() {
  try {
    const res = await listPictureVoByPageUsingPost({
      category: picture.value?.category || undefined,
      current: 1,
      pageSize: 8,
      sortField: 'createTime',
      sortOrder: 'descend',
    })
    if (res.data.code === 0 && res.data.data) {
      relatedList.value = (res.data.data.records ?? [])
        .filter((p) => String(p.id) !== pictureId.value)
        .slice(0, 6)
    }
  } catch (e) {
    console.error(e)
  }
}

function goToDetail(id?: number | string) {
  if (id) window.open('/picture/detail?id=' + id, '_blank')
}

function formatSize(bytes?: number): string {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(2) + ' MB'
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

function onDownload() {
  if (picture.value?.url) window.open(picture.value.url, '_blank')
}

function onLike() { message.success('收藏成功') }
function onFollow() { message.success('关注成功') }
function onShare() {
  if (navigator.clipboard && picture.value) {
    navigator.clipboard.writeText(window.location.href).then(() => message.success('链接已复制'))
  }
}

function onSubmitComment() {
  if (!commentText.value.trim()) { message.warning('请输入评论内容'); return }
  submitting.value = true
  setTimeout(() => { message.success('评论发表成功'); commentText.value = ''; submitting.value = false }, 600)
}

watch(() => route.query.id, () => { if (route.path === '/picture/detail') loadPicture() })
onMounted(loadPicture)
</script>

<style scoped>
.picture-detail-page {
  max-width: 1200px;
  margin: 0 auto;
  padding-bottom: 48px;
}

/* 左图右信息布局 */
.detail-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 32px;
  margin-bottom: 40px;
}

/* 左侧大图 */
.image-column {
  min-width: 0;
}

.image-frame {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.3s;
}

.image-frame:hover {
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.1);
}

.hero-image {
  width: 100%;
  max-height: 75vh;
  object-fit: contain;
  border-radius: 16px;
}

:deep(.preview-mask) {
  border-radius: 16px;
}

/* 右侧信息卡 */
.info-column {
  min-width: 0;
}

.info-card {
  background: #fff;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 24px;
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.pic-title {
  flex: 1;
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  line-height: 1.4;
  margin: 0;
  word-break: break-word;
}

.follow-btn {
  flex-shrink: 0;
  border-radius: 20px;
  padding: 0 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 500;
}

.follow-btn:hover {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%) !important;
}

/* 作者信息 */
.author-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%);
  border-radius: 12px;
  margin-bottom: 18px;
  transition: transform 0.2s;
}

.author-card:hover {
  transform: translateY(-1px);
}

.author-avatar {
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.author-meta {
  font-size: 12px;
  color: #999;
}

/* 介绍区域 */
.desc-section, .tag-section {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #666;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.section-icon {
  color: #667eea;
  font-size: 14px;
}

.desc-text {
  font-size: 14px;
  line-height: 1.8;
  color: #555;
  margin: 0;
}

.tag-content {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.meta-tag {
  border-radius: 14px;
  padding: 2px 10px;
  font-size: 12px;
}

.no-data {
  font-size: 13px;
  color: #bbb;
}

/* 元信息网格 */
.meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 20px;
}

.meta-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  background: #fafafa;
  border-radius: 8px;
}

.cell-label {
  font-size: 11px;
  color: #aaa;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.cell-value {
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

/* 操作按钮 */
.action-area {
  margin-top: 8px;
}

.download-btn {
  height: 44px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  margin-bottom: 12px;
}

.download-btn:hover {
  background: linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%) !important;
}

.tool-bar {
  display: flex;
  gap: 8px;
}

.tool-btn {
  flex: 1;
  border-radius: 8px;
}

/* 相关推荐 */
.recommend-section {
  margin-bottom: 40px;
}

.recommend-header {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 18px;
}

.recommend-title {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0;
}

.recommend-count {
  font-size: 13px;
  color: #aaa;
}

.masonry-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
}

.masonry-card {
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  cursor: pointer;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
}

.masonry-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.12);
}

.masonry-img-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #f0f0f0;
}

.masonry-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}

.masonry-card:hover .masonry-img {
  transform: scale(1.06);
}

.masonry-actions {
  position: absolute;
  bottom: 8px;
  right: 8px;
  opacity: 0;
  transition: opacity 0.25s;
}

.masonry-card:hover .masonry-actions {
  opacity: 1;
}

.action-icon {
  background: rgba(255, 255, 255, 0.9) !important;
  border: none !important;
  color: #555 !important;
}

.masonry-badge {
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

.masonry-info {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.masonry-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.masonry-user {
  font-size: 11px;
  color: #999;
}

/* 评论区 */
.comment-section {
  background: #fff;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06);
}

.comment-title {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 加载状态 */
.loading-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 500px;
}

/* 响应式 */
@media (max-width: 768px) {
  .detail-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .info-card {
    position: static;
    padding: 20px;
  }
  .card-header {
    flex-direction: column;
  }
  .masonry-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>
