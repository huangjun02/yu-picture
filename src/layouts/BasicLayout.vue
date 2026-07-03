<template>
  <div id="basicLayout">
    <a-layout style="min-height: 100vh">
      <a-layout-header class="header">
        <GlobalHeader />
      </a-layout-header>

      <a-layout-content class="content">
        <router-view/>
      </a-layout-content>

      <a-layout-footer class="footer">
        <a href="https://www.codefather.cn" target="_blank">
          编程导航 by 程序员鱼皮
        </a>
      </a-layout-footer>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
import GlobalHeader from '@/components/icons/GlobalHeader.vue'
</script>

<style scoped>
.header {
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 24px;
  display: flex;
  align-items: center;
  height: 64px;
  line-height: 64px;
}

.content {
  padding: 24px;
  background: #f5f5f5;
}

.footer {
  text-align: center;
  background: #f5f5f5;
  padding: 24px;
  color: #999;
}
</style>
