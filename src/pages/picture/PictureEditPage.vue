<template>
  <div class="picture-edit-page">
    <a-card title="修改图片" :bordered="false">
      <div v-if="loading" class="loading-wrap">
        <a-spin size="large" />
        <p>正在加载图片信息...</p>
      </div>
      <a-result
        v-else-if="!picture"
        status="error"
        title="加载失败"
        sub-title="未找到对应的图片"
      >
        <template #extra>
          <a-button type="primary" @click="goBack">返回</a-button>
        </template>
      </a-result>
      <template v-else>
        <a-form :model="formData" layout="vertical">
          <a-form-item label="图片文件">
            <PictureUpload
              ref="uploadRef"
              :initial-url="(picture as any).url || ''"
              :initial-name="picture?.name || ''"
              :max-count="1"
              :max-size="10"
              placeholder="上传新图片替换当前图片"
            />
            <div class="form-tint">不需要换图请保持当前图片</div>
          </a-form-item>
        </a-form>
        <a-form :model="formData" layout="vertical" @finish="onSubmit" class="meta-form">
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
              <a-button type="primary" html-type="submit" :loading="submitting">保存修改</a-button>
              <a-button @click="goBack">取消</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </template>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import PictureUpload from '@/components/PictureUpload/PictureUpload.vue'
import { editPictureUsingPost, getPictureVoByIdUsingGet, listPictureTagCategoryUsingGet, uploadPictureUsingPost } from '@/api/pictureController'

const MAX_SAFE = 9007199254740991
const route = useRoute()
const router = useRouter()

const loading = ref(true)
const picture = ref<API.PictureVO | null>(null)
const uploadRef = ref<InstanceType<typeof PictureUpload>>()
const submitting = ref(false)
const categoryOptions = ref<string[]>([])
const tagOptions = ref<{ label: string; value: string }[]>([])
const pictureId = ref('')

const formData = reactive<API.PictureEditRequest>({
  id: undefined,
  name: '',
  category: undefined,
  tags: [],
  introduction: '',
})

function getPictureId(): string | null {
  const id = (route.query.id || route.params.id) as string
  return id && /^\d+$/.test(id) ? id : null
}

function buildIdParam(idStr: string) {
  const num = Number(idStr)
  return num <= MAX_SAFE && num >= -MAX_SAFE ? { id: num } : { id: idStr }
}

async function loadPicture(idStr: string) {
  loading.value = true
  try {
    const res = await getPictureVoByIdUsingGet(buildIdParam(idStr) as any)
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data
      pictureId.value = idStr
      formData.id = res.data.data.id
      formData.name = res.data.data.name || ''
      formData.category = res.data.data.category || undefined
      formData.tags = res.data.data.tags || []
      formData.introduction = res.data.data.introduction || ''
    } else {
      picture.value = null
    }
  } catch (e) {
    picture.value = null
  } finally {
    loading.value = false
  }
}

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

async function onSubmit() {
  if (!uploadRef.value?.validate()) return
  submitting.value = true
  try {
    const file = uploadRef.value!.getFile()
    if (file) {
      const res = await uploadPictureUsingPost(
        { id: pictureId.value } as any,
        { name: formData.name, category: formData.category, tags: formData.tags, introduction: formData.introduction },
        file,
      )
      if (res.data.code === 0 && res.data.data) {
        message.success('图片修改成功')
        goBack()
      } else {
        message.error(res.data.message ?? '图片修改失败')
      }
    } else {
      const res = await editPictureUsingPost({
        id: pictureId.value as any,
        name: formData.name,
        category: formData.category,
        tags: formData.tags,
        introduction: formData.introduction,
      })
      if (res.data.code === 0 && res.data.data) {
        message.success('图片修改成功')
        goBack()
      } else {
        message.error(res.data.message ?? '图片修改失败')
      }
    }
  } catch (e) {
    message.error('图片修改失败')
  } finally {
    submitting.value = false
  }
}

function goBack() {
  router.back()
}

onMounted(() => {
  const id = getPictureId()
  if (id) loadPicture(id)
  else loading.value = false
  loadTagCategory()
})
</script>

<style scoped>
.picture-edit-page { max-width: 720px; margin: 0 auto; }
.loading-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 0; gap: 16px; color: #999; }
.meta-form { margin-top: 8px; }
.form-tint { font-size: 12px; color: #999; margin-top: 4px; }
</style>