<template>
  <router-view />
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

// Restore session on page refresh
const savedUser = sessionStorage.getItem('currentUser')
if (savedUser) {
  const user = JSON.parse(savedUser)
  userStore.currentUser = user
  userStore.isLoggedIn = true
}

watch(() => userStore.currentUser, (val) => {
  if (val) {
    sessionStorage.setItem('currentUser', JSON.stringify(val))
  } else {
    sessionStorage.removeItem('currentUser')
  }
}, { deep: true })
</script>