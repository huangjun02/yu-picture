<template>
  <div class="batch-upload-page">
    <a-card title="批量抓取图片" :bordered="false">
      <a-alert
        type="warning"
        show-icon
        message="仅管理员可用"
        description="从 Bing 搜索批量抓取图片并入库。为防止滥用，单次最多抓取 30 张，请合理使用。"
        style="margin-bottom: 24px"
      />
      <a-form :model="formData" layout="vertical" @finish="onSubmit">
        <a-form-item
          label="搜索词"
          name="searchText"
          :rules="[{ required: true, message: '请输入搜索词' }]"
        >
          <a-input
            v-model:value="formData.searchText"
            placeholder="如：风景、城市夜景、动漫壁纸"
            allow-clear
            :maxlength="50"
            show-count
          >
            <template #prefix>
              <SearchOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item label="抓取数量" name="count">
          <a-slider
            v-model:value="formData.count"
            :min="1"
            :max="30"
            :marks="sliderMarks"
          />
        </a-form-item>

        <a-form-item label="名称前缀（可选）" name="namePrefix">
          <a-input
            v-model:value="formData.namePrefix"
            placeholder="图片将命名为：前缀1、前缀2…（不填则用搜索词）"
            allow-clear
            :maxlength="30"
          >
            <template #prefix>
              <TagsOutlined />
            </template>
          </a-input>
          <div v-if="previewName" class="name-preview">
            命名预览：<a-tag color="blue">{{ previewName }}</a-tag>
          </div>
        </a-form-item>

        <a-form-item>
          <a-space>
            <a-button type="primary" html-type="submit" :loading="submitting" danger>
              <template #icon><CloudDownloadOutlined /></template>
              开始抓取
            </a-button>
            <a-button @click="onReset" :disabled="submitting">重置</a-button>
          </a-space>
        </a-form-item>
      </a-form>

      <!-- 抓取结果展示 -->
      <a-modal
        v-model:open="resultVisible"
        :title="resultTitle"
        :footer="null"
        width="480px"
      >
        <div class="result-box">
          <a-result
            :status="resultStatus"
            :title="resultTitle"
            :sub-title="resultSubtitle"
          >
            <template #extra>
              <a-space>
                <a-button v-if="resultCount > 0" type="primary" @click="goManage">
                  去图片管理查看
                </a-button>
                <a-button @click="resultVisible = false">继续抓取</a-button>
              </a-space>
            </template>
          </a-result>
        </div>
      </a-modal>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { CloudDownloadOutlined, SearchOutlined, TagsOutlined } from '@ant-design/icons-vue'
import { uploadPictureByBatchUsingPost } from '@/api/pictureController'

const router = useRouter()

const formData = reactive<API.PictureUploadByBatchRequest>({
  searchText: '',
  count: 10,
  namePrefix: '',
})

const submitting = ref(false)
const resultVisible = ref(false)
const resultStatus = ref<'success' | 'warning' | 'error'>('success')
const resultTitle = ref('')
const resultSubtitle = ref('')
const resultCount = ref(0)

const sliderMarks = {
  1: '1',
  10: '10',
  20: '20',
  30: '30',
}

const previewName = computed(() => {
  const prefix = formData.namePrefix?.trim() || formData.searchText?.trim()
  return prefix ? `${prefix}1` : ''
})

async function onSubmit() {
  if (!formData.searchText?.trim()) {
    message.error('请输入搜索词')
    return
  }
  submitting.value = true
  try {
    const res = await uploadPictureByBatchUsingPost({
      searchText: formData.searchText.trim(),
      count: formData.count,
      namePrefix: formData.namePrefix?.trim() || undefined,
    })
    if (res.data.code === 0) {
      const count = res.data.data ?? 0
      resultCount.value = count
      if (count > 0) {
        resultStatus.value = 'success'
        resultTitle.value = `成功导入 ${count} 张图片`
        resultSubtitle.value = `搜索词「${formData.searchText.trim()}」的图片已抓取入库，可在图片管理中查看。`
      } else {
        resultStatus.value = 'warning'
        resultTitle.value = '没有图片成功导入'
        resultSubtitle.value = '可能是网络波动或图源不可访问，请更换搜索词后重试。'
      }
      resultVisible.value = true
    } else {
      message.error(res.data.message ?? '批量抓取失败')
    }
  } catch (e) {
    console.error(e)
    message.error('批量抓取失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

function goManage() {
  resultVisible.value = false
  router.push('/admin/pictureManage')
}

function onReset() {
  formData.searchText = ''
  formData.count = 10
  formData.namePrefix = ''
}
</script>

<style scoped>
.batch-upload-page { max-width: 720px; margin: 0 auto; }
.name-preview { margin-top: 8px; font-size: 13px; color: #555; }
.result-box { display: flex; justify-content: center; }
</style>
