import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '@/mock/users'
import { users } from '@/mock/users'

export const useUserStore = defineStore('user', () => {
  const currentUser = ref<User | null>(null)
  const isLoggedIn = ref(false)

  function login(username: string, password: string): { success: boolean; message: string } {
    const user = users.find(u => u.username === username && u.password === password)
    if (user) {
      currentUser.value = user
      isLoggedIn.value = true
      return { success: true, message: '登录成功' }
    }
    return { success: false, message: '用户名或密码错误' }
  }

  function logout() {
    currentUser.value = null
    isLoggedIn.value = false
  }

  return { currentUser, isLoggedIn, login, logout }
})