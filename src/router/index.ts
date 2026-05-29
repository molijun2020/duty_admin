import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/admin/team',
    children: [
      { path: 'team', name: 'AdminTeam', component: () => import('@/views/admin/TeamManagement.vue'), meta: { title: '班组管理' } },
      { path: 'schedule', name: 'AdminSchedule', component: () => import('@/views/admin/ScheduleManagement.vue'), meta: { title: '排班管理' } },
      { path: 'shift', name: 'AdminShift', component: () => import('@/views/admin/ShiftManagement.vue'), meta: { title: '班次管理' } },
      { path: 'duty-records', name: 'AdminDutyRecords', component: () => import('@/views/admin/DutyRecords.vue'), meta: { title: '值班记录' } },
      { path: 'auth-config', name: 'AdminAuthConfig', component: () => import('@/views/admin/AuthConfig.vue'), meta: { title: '值守授权配置' } },
      { path: 'card-config', name: 'AdminCardConfig', component: () => import('@/views/admin/CardConfig.vue'), meta: { title: '卡片配置' } },
      { path: 'supervise', name: 'AdminSupervise', component: () => import('@/views/admin/SuperviseList.vue'), meta: { title: '值守督办' } },
    ],
  },
  {
    path: '/enterprise',
    component: () => import('@/layouts/EnterpriseLayout.vue'),
    redirect: '/enterprise/team',
    children: [
      { path: 'team', name: 'EnterpriseTeam', component: () => import('@/views/enterprise/TeamManagement.vue'), meta: { title: '班组管理' } },
      { path: 'schedule', name: 'EnterpriseSchedule', component: () => import('@/views/enterprise/ScheduleManagement.vue'), meta: { title: '排班管理' } },
      { path: 'shift', name: 'EnterpriseShift', component: () => import('@/views/enterprise/ShiftManagement.vue'), meta: { title: '班次管理' } },
      { path: 'scenes', name: 'EnterpriseScenes', component: () => import('@/views/enterprise/SceneList.vue'), meta: { title: '场景列表' } },
      { path: 'scenes/mark/:id', name: 'SceneMark', component: () => import('@/views/enterprise/SceneMark.vue'), meta: { title: '标识标记' } },
      { path: 'scenes/data-config/:id', name: 'SceneDataConfig', component: () => import('@/views/enterprise/SceneDataConfig.vue'), meta: { title: '数据配置' } },
      { path: 'supervise', name: 'EnterpriseSupervise', component: () => import('@/views/enterprise/SuperviseList.vue'), meta: { title: '值守督办' } },
    ],
  },
  {
    path: '/guard',
    component: () => import('@/layouts/GuardLayout.vue'),
    children: [
      { path: 'dashboard', name: 'GuardDashboard', component: () => import('@/views/guard/DutyDashboard.vue'), meta: { title: '值守大屏' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/login' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  const userStr = sessionStorage.getItem('currentUser')
  if (to.path !== '/login' && !userStr) {
    next('/login')
  } else {
    next()
  }
})

export default router