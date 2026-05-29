<template>
  <div>
    <a-layout-header class="layout-header">
      <div class="logo">消防值守监管系统 - 值守大屏</div>
      <div class="user-info">
        <span>{{ userStore.currentUser?.name || '值班员' }}</span>
        <a-button type="link" style="color:rgba(255,255,255,0.65)" @click="handleLogout">退出登录</a-button>
      </div>
    </a-layout-header>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>