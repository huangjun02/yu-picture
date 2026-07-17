<template>
  <div class="picture-upload">
    <div v-if="!hasFile && !initialUrl" class="upload-area">
      <a-upload
        v-model:file-list="fileList"
        name="file"
        list-type="picture-card"
        :before-upload="beforeUpload"
        :custom-request="onCustomUpload"
        :max-count="maxCount"
        :accept="accept"
        :disabled="disabled"
      >
        <div v-if="fileList.length < maxCount">
          <PlusOutlined />
          <div style="margin-top: 8px">{{ placeholder }}</div>
        </div>
      </a-upload>
    </div>

    <div v-else class="preview-area">
      <div class="preview-card">
        <img :src="displayUrl" :alt="fileName" class="preview-image" />
        <div class="preview-mask">
          <a-space>
            <a-button type="link" size="small" :icon="h(UploadOutlined)" @click="reUpload">
              重新上传
            </a-button>
            <a-button type="link" size="small" danger :icon="h(DeleteOutlined)" @click="removeFile">
              删除
            </a-button>
          </a-space>
        </div>
      </div>
      <div class="file-meta">
        <span class="file-name">{{ fileName }}</span>
        <span v-if="fileSize > 0" class="file-size">{{ formatSize(fileSize) }}</span>
      </div>
    </div>

    <div v-if="errorMsg" class="upload-error">{{ errorMsg }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined, UploadOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import type { UploadProps } from 'ant-design-vue'

interface Props {
  maxCount?: number
  accept?: string
  disabled?: boolean
  placeholder?: string
  maxSize?: number
  initialUrl?: string
  initialName?: string
}

const props = withDefaults(defineProps<Props>(), {
  maxCount: 1,
  accept: 'image/*',
  disabled: false,
  placeholder: '上传图片',
  maxSize: 10,
  initialUrl: '',
  initialName: '',
})

const fileList = ref<any[]>([])
const uploadedFile = ref<File | undefined>()
const previewUrl = ref('')
const errorMsg = ref('')

const hasFile = computed(() => !!uploadedFile.value || !!props.initialUrl)
const displayUrl = computed(() => previewUrl.value || props.initialUrl)
const fileName = computed(() => {
  if (uploadedFile.value) return uploadedFile.value.name
  if (props.initialName) return props.initialName
  return props.initialUrl ? '当前图片' : ''
})
const fileSize = computed(() => uploadedFile.value?.size ?? 0)

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
  return (bytes / 1024 / 1024).toFixed(2) + " MB"
}

function getFile(): File | undefined {
  return uploadedFile.value
}

function validate(): boolean {
  if (!uploadedFile.value && !props.initialUrl) {
    errorMsg.value = '请上传图片'
    return false
  }
  errorMsg.value = ''
  return true
}

function reset() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  fileList.value = []
  uploadedFile.value = undefined
  previewUrl.value = ''
  errorMsg.value = ''
}

function reUpload() {
  removeFile()
}

function removeFile() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  fileList.value = []
  uploadedFile.value = undefined
  previewUrl.value = ''
  errorMsg.value = ''
}

const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('仅支持上传图片文件')
    return false
  }
  const isLtMax = file.size / 1024 / 1024 < props.maxSize
  if (!isLtMax) {
    message.error(`图片大小不能超过 ${props.maxSize}MB`)
    return false
  }
  return true
}

const onCustomUpload: UploadProps['customRequest'] = (options) => {
  const file = options.file as File
  uploadedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  options.onSuccess?.({}, options.file as any)
}

defineExpose({ getFile, validate, reset, hasFile })
</script>

<style scoped>
.picture-upload { width: 100%; }
.upload-area { display: flex; }
.preview-area { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.preview-card { position: relative; width: 200px; height: 200px; border-radius: 8px; overflow: hidden; border: 1px solid #d9d9d9; box-sizing: border-box; }
.preview-image { width: 100%; height: 100%; object-fit: cover; }
.preview-mask { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.45); opacity: 0; transition: opacity 0.2s; }
.preview-card:hover .preview-mask { opacity: 1; }
.file-meta { display: flex; align-items: center; gap: 12px; font-size: 13px; color: #555; }
.file-name { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.file-size { color: #999; }
.upload-error { color: #ff4d4f; font-size: 12px; margin-top: 4px; line-height: 1.5; }
</style>