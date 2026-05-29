<template>
  <a-layout class="layout-container">
    <a-layout-header class="layout-header">
      <div class="logo">消防值守监管系统 - {{ userStore.currentUser?.enterpriseName || '企业管理' }}</div>
      <div class="user-info">
        <span>{{ userStore.currentUser?.name || '企业用户' }}</span>
        <a-button type="link" style="color:rgba(255,255,255,0.65)" @click="handleLogout">退出登录</a-button>
      </div>
    </a-layout-header>
    <a-layout>
      <a-layout-sider width="220" style="background:#fff">
        <a-menu mode="inline" :selectedKeys="[currentRoute]" :openKeys="openKeys" @openChange="onOpenChange" style="height:100%;border-right:0">
          <a-sub-menu key="dutyRoom">
            <template #icon><HomeOutlined /></template>
            <template #title>值班室管理</template>
            <a-menu-item key="team" @click="router.push('/enterprise/team')">
              <TeamOutlined />班组管理
            </a-menu-item>
            <a-menu-item key="shift" @click="router.push('/enterprise/shift')">
              <FieldTimeOutlined />班次管理
            </a-menu-item>
            <a-menu-item key="schedule" @click="router.push('/enterprise/schedule')">
              <CalendarOutlined />排班管理
            </a-menu-item>
          </a-sub-menu>
          <a-menu-item key="scenes" @click="router.push('/enterprise/scenes')">
            <template #icon><EnvironmentOutlined /></template>场景列表
          </a-menu-item>
          <a-sub-menu key="superviseMgmt">
            <template #icon><BellOutlined /></template>
            <template #title>督办管理</template>
            <a-menu-item key="supervise" @click="router.push('/enterprise/supervise')">
              <EyeOutlined />值守督办
            </a-menu-item>
          </a-sub-menu>
        </a-menu>
      </a-layout-sider>
      <a-layout-content class="layout-content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import { TeamOutlined, CalendarOutlined, EnvironmentOutlined, HomeOutlined, BellOutlined, EyeOutlined, FieldTimeOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const currentRoute = computed(() => {
  const path = route.path.split('/')
  // 处理 /enterprise/scenes/mark/:id 和 /enterprise/scenes/data-config/:id 等情况
  if (path.length >= 4 && path[2] === 'scenes') return 'scenes'
  return path.pop() || 'team'
})

// 子路由到父级菜单的映射
const routeToSubMenu: Record<string, string> = {
  team: 'dutyRoom',
  schedule: 'dutyRoom',
  shift: 'dutyRoom',
  supervise: 'superviseMgmt',
}

// 当前展开的一级菜单
const openKeys = ref<string[]>(['dutyRoom'])

// 监听路由变化自动展开对应菜单
watch(currentRoute, (val) => {
  const parentKey = routeToSubMenu[val]
  if (parentKey && !openKeys.value.includes(parentKey)) {
    openKeys.value.push(parentKey)
  }
}, { immediate: true })

function onOpenChange(keys: string[]) {
  openKeys.value = keys
}

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>