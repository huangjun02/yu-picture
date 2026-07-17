<template>
  <div class="picture-upload-page">
    <a-card title="创建图片" :bordered="false">
      <a-form :model="formData" layout="vertical">
        <a-form-item label="图片文件" required>
          <PictureUpload
            ref="uploadRef"
            :max-count="1"
            :max-size="10"
            placeholder="上传图片"
          />
        </a-form-item>
      </a-form>
      <a-form
        v-if="hasFile"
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
import PictureUpload from '@/components/PictureUpload/PictureUpload.vue'
import { uploadPictureUsingPost, listPictureTagCategoryUsingGet } from '@/api/pictureController'

const extRegex = new RegExp('\.[^.]+$')

const formData = reactive<API.PictureEditRequest>({
  name: '',
  category: undefined,
  tags: [],
  introduction: '',
})

const uploadRef = ref<InstanceType<typeof PictureUpload>>()
const submitting = ref(false)
const categoryOptions = ref<string[]>([])
const tagOptions = ref<{ label: string; value: string }[]>([])
const hasFile = computed(() => !!uploadRef.value?.hasFile)
const defaultFileName = ref('')

watch(() => uploadRef.value?.getFile()?.name, (newName: string | undefined) => {
  if (!newName) return
  const clean = newName.replace(extRegex, '')
  if (clean && !defaultFileName.value) {
    defaultFileName.value = clean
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

function getFinalName(): string {
  const file = uploadRef.value?.getFile()
  const fileClean = (file?.name ? file.name.replace(extRegex, '') : '') || ''
  if (!formData.name || formData.name === defaultFileName.value) {
    return fileClean || formData.name || ''
  }
  return formData.name || ''
}

async function onSubmit() {
  if (!uploadRef.value?.validate()) return
  submitting.value = true
  try {
    const file = uploadRef.value!.getFile()!
    const res = await uploadPictureUsingPost(
      {},
      { name: getFinalName(), category: formData.category, tags: formData.tags, introduction: formData.introduction },
      file,
    )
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
  defaultFileName.value = ''
  uploadRef.value?.reset()
}

loadTagCategory()
</script>

<style scoped>
.picture-upload-page { max-width: 720px; margin: 0 auto; }
.meta-form { margin-top: 8px; animation: fadeIn 0.25s ease-in-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
</style>