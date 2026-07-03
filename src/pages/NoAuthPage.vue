<template>
  <div class="no-auth">
    <a-result
      status="403"
      title="403"
      sub-title="抱歉，你无权访问该页面"
    >
      <template #extra>
        <a-button type="primary" @click="goHome">返回首页</a-button>
      </template>
    </a-result>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
const goHome = () => router.replace('/')
</script>

<style scoped>
.no-auth {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}
</style>
