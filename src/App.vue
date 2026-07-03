<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { healthUsingGet } from '@/api/mainController'

healthUsingGet().then((res) => {
  console.log(res)
})
</script>
