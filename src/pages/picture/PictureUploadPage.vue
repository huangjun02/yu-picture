<template>
  <div class="picture-upload-page">
    <a-card title="创建图片" :bordered="false">
      <a-form layout="vertical">
        <a-form-item label="上传方式" required>
          <a-segmented v-model:value="uploadMode" :options="modeOptions" block />
        </a-form-item>

        <a-form-item v-if="uploadMode === 'local'" label="图片文件" required>
          <a-upload-dragger
            v-model:file-list="fileList"
            name="file"
            :max-count="1"
            :accept="accept"
            :before-upload="beforeUpload"
            :custom-request="onCustomUpload"
            :show-upload-list="false"
            :disabled="submitting"
          >
            <p class="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p class="ant-upload-text">点击或拖拽图片到此处上传</p>
            <p class="ant-upload-hint">支持 jpg / jpeg / png / webp，不超过 {{ maxSizeMB }}MB</p>
          </a-upload-dragger>
          <div v-if="localPreview" class="preview-box">
            <img :src="localPreview" alt="本地图片预览" />
            <div class="preview-meta">
              <span>{{ localFile?.name }}</span>
              <a-button type="link" size="small" danger @click="clearLocalFile">移除</a-button>
            </div>
          </div>
        </a-form-item>

        <a-form-item v-else label="图片 URL" required>
          <a-input
            v-model:value="url"
            placeholder="请输入远程图片地址，如 https://example.com/photo.jpg"
            allow-clear
          >
            <template #prefix>
              <LinkOutlined />
            </template>
          </a-input>
          <div v-if="urlPreview" class="preview-box">
            <img :src="urlPreview" alt="URL 图片预览" @error="onUrlPreviewError" />
            <div class="preview-meta">
              <span>{{ urlBasename }}</span>
            </div>
          </div>
        </a-form-item>
      </a-form>

      <a-form
        v-if="canSubmit"
        :model="formData"
        layout="vertical"
        @finish="onSubmit"
        class="meta-form"
      >
        <a-form-item label="图片名称" name="name" :rules="[{ required: true, message: '请输入图片名称' }]">
          <a-input v-model:value="formData.name" placeholder="请输入图片名称" :maxlength="50" show-count />
        </a-form-item>
        <a-form-item label="分类" name="category">
          <a-select v-model:value="formData.category" placeholder="请选择分类" allow-clear>
            <a-select-option v-for="item in categoryOptions" :key="item" :value="item">{{ item }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="标签" name="tags">
          <a-select v-model:value="formData.tags" mode="tags" placeholder="请输入或选择标签" :options="tagOptions" allow-clear />
        </a-form-item>
        <a-form-item label="简介" name="introduction">
          <a-textarea v-model:value="formData.introduction" placeholder="请输入图片简介" :rows="4" :maxlength="200" show-count />
        </a-form-item>
        <a-form-item>
          <a-space>
            <a-button type="primary" html-type="submit" :loading="submitting">提交</a-button>
            <a-button @click="onReset">重置</a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { InboxOutlined, LinkOutlined } from '@ant-design/icons-vue'
import type { UploadProps } from 'ant-design-vue'
import {
  listPictureTagCategoryUsingGet,
  uploadPictureByUrlUsingPost,
  uploadPictureUsingPost,
} from '@/api/pictureController'

const extRegex = new RegExp('\.[^.]+$')
const maxSizeMB = 10
const accept = 'image/jpeg,image/jpg,image/png,image/webp'

const uploadMode = ref<'local' | 'url'>('local')
const modeOptions = [
  { label: '本地上传', value: 'local' },
  { label: 'URL 导入', value: 'url' },
]

const formData = reactive<API.PictureUploadByUrlRequest>({
  name: '',
  category: undefined,
  tags: [],
  introduction: '',
})

const fileList = ref<any[]>([])
const localFile = ref<File | undefined>()
const localPreview = ref('')
const url = ref('')
const submitting = ref(false)
const categoryOptions = ref<string[]>([])
const tagOptions = ref<{ label: string; value: string }[]>([])
const defaultName = ref('')

const canSubmit = computed(() =>
  uploadMode.value === 'url' ? !!url.value.trim() : !!localFile.value,
)

const urlPreview = computed(() => {
  const value = url.value.trim()
  return /^https?:\/\//i.test(value) ? value : ''
})

const urlBasename = computed(() => getDefaultNameFromUrl(url.value) || url.value.trim())

function getDefaultNameFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim())
    const segments = parsed.pathname.split('/').filter(Boolean)
    const last = segments[segments.length - 1] || ''
    return last.replace(extRegex, '') || parsed.hostname
  } catch {
    return ''
  }
}

watch(url, (newUrl) => {
  const derived = getDefaultNameFromUrl(newUrl)
  if (derived && (!formData.name || formData.name === defaultName.value)) {
    defaultName.value = derived
    formData.name = derived
  }
  if (!derived && !defaultName.value) {
    formData.name = ''
  }
})

watch(localFile, (file) => {
  if (!file) return
  const clean = file.name.replace(extRegex, '')
  if (clean && !defaultName.value) {
    defaultName.value = clean
    formData.name = clean
  }
})

async function loadTagCategory() {
  try {
    const res = await listPictureTagCategoryUsingGet()
    if (res.data.code === 0 && res.data.data) {
      categoryOptions.value = res.data.data.categoryList ?? []
      tagOptions.value = (res.data.data.tagList ?? []).map((t) => ({ label: t, value: t }))
    }
  } catch (e) {
    console.error(e)
  }
}

const beforeUpload = (file: File) => {
  const isImage = /^image\/(jpeg|jpg|png|webp)$/i.test(file.type)
  if (!isImage) {
    message.error('仅支持 jpg / jpeg / png / webp 图片')
    return false
  }
  const isLtMax = file.size / 1024 / 1024 < maxSizeMB
  if (!isLtMax) {
    message.error(`图片大小不能超过 ${maxSizeMB}MB`)
    return false
  }
  return true
}

const onCustomUpload: UploadProps['customRequest'] = (options) => {
  const file = options.file as File
  clearLocalPreview()
  localFile.value = file
  localPreview.value = URL.createObjectURL(file)
  options.onSuccess?.({}, options.file as any)
}

function clearLocalPreview() {
  if (localPreview.value) URL.revokeObjectURL(localPreview.value)
  localPreview.value = ''
}

function clearLocalFile() {
  clearLocalPreview()
  fileList.value = []
  localFile.value = undefined
}

function getFinalName(): string {
  const submitted = formData.name.trim()
  if (submitted && submitted !== defaultName.value) {
    return submitted
  }
  if (uploadMode.value === 'url') {
    return getDefaultNameFromUrl(url.value) || submitted
  }
  const clean = localFile.value?.name.replace(extRegex, '') || ''
  return clean || submitted
}

function onUrlPreviewError() {
  message.error('URL 图片预览失败，请检查地址是否可访问')
}

async function onSubmit() {
  if (uploadMode.value === 'url' && !url.value.trim()) {
    message.error('请输入图片 URL')
    return
  }
  if (uploadMode.value === 'local' && !localFile.value) {
    message.error('请选择图片文件')
    return
  }
  submitting.value = true
  try {
    const meta = {
      name: getFinalName(),
      category: formData.category,
      tags: formData.tags,
      introduction: formData.introduction,
    }
    const res =
      uploadMode.value === 'url'
        ? await uploadPictureByUrlUsingPost({ ...meta, url: url.value.trim() })
        : await uploadPictureUsingPost({}, meta, localFile.value)
    if (res.data.code === 0 && res.data.data) {
      message.success('图片创建成功')
      onReset()
    } else {
      message.error(res.data.message ?? '图片创建失败')
    }
  } catch (e) {
    console.error(e)
    message.error('图片上传失败')
  } finally {
    submitting.value = false
  }
}

function onReset() {
  formData.name = ''
  formData.category = undefined
  formData.tags = []
  formData.introduction = ''
  defaultName.value = ''
  url.value = ''
  clearLocalFile()
}

loadTagCategory()
</script>

<style scoped>
.picture-upload-page { max-width: 720px; margin: 0 auto; }
.meta-form { margin-top: 8px; animation: fadeIn 0.25s ease-in-out; }
.preview-box { display: flex; align-items: center; gap: 16px; margin-top: 12px; }
.preview-box img { width: 160px; height: 120px; object-fit: cover; border-radius: 8px; border: 1px solid #d9d9d9; }
.preview-meta { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: #555; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
</style>
