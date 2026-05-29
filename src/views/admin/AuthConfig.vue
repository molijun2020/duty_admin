<template>
  <a-card title="值守授权配置">
    <template #extra>
      <a-button type="primary" @click="showAddModal">新增授权</a-button>
    </template>
    <a-table :dataSource="configs" :columns="columns" rowKey="id" :pagination="{ pageSize: 10 }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'status'">
          <a-tag :color="record.status === 'active' ? 'green' : 'default'">{{ record.status === 'active' ? '已启用' : '已停用' }}</a-tag>
        </template>
        <template v-if="column.key === 'enterpriseNames'">
          {{ record.enterpriseNames.join('、') }}
        </template>
        <template v-if="column.key === 'action'">
          <a-button type="link" @click="editConfig(record)">编辑</a-button>
          <a-popconfirm title="确定删除?" @confirm="deleteConfig(record.id)">
            <a-button type="link" danger>删除</a-button>
          </a-popconfirm>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="modalVisible" :title="isEdit ? '编辑授权' : '新增授权'" @ok="handleSave" @cancel="handleCancel" width="600px">
      <a-form :model="form" layout="vertical">
        <a-form-item label="授权名称" required>
          <a-input v-model:value="form.name" />
        </a-form-item>
        <a-form-item label="授权班组" required>
          <a-select v-model:value="form.teamId" @change="onTeamChange">
            <a-select-option v-for="t in teams" :key="t.id" :value="t.id">{{ t.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="排班名称" required>
          <a-input v-model:value="form.scheduleName" placeholder="如：2026年5月排班" />
        </a-form-item>
        <a-form-item label="授权企业" required>
          <a-select mode="multiple" v-model:value="form.enterpriseIds" @change="onEnterpriseChange" placeholder="选择授权查看的企业">
            <a-select-option v-for="e in enterprises" :key="e.id" :value="e.id">{{ e.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="状态">
          <a-switch v-model:checked="isActive" checked-children="启用" un-checked-children="停用" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getAuthConfigs, saveAuthConfigs } from '@/mock/authConfigs'
import { getTeams } from '@/mock/teams'
import { enterprises } from '@/mock/users'
import type { AuthConfig } from '@/mock/authConfigs'
import type { Team } from '@/mock/teams'

const columns = [
  { title: '授权名称', dataIndex: 'name', key: 'name' },
  { title: '班组', dataIndex: 'teamName', key: 'teamName' },
  { title: '排班名称', dataIndex: 'scheduleName', key: 'scheduleName' },
  { title: '授权企业', dataIndex: 'enterpriseNames', key: 'enterpriseNames' },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'action' },
]

const configs = ref<AuthConfig[]>([])
const teams = ref<Team[]>([])
const modalVisible = ref(false)
const isEdit = ref(false)
const editingId = ref('')
const isActive = ref(true)
const form = ref<Partial<AuthConfig>>({
  name: '',
  teamId: '',
  teamName: '',
  scheduleName: '',
  enterpriseIds: [],
  enterpriseNames: [],
})

onMounted(() => {
  loadData()
})

function loadData() {
  configs.value = getAuthConfigs()
  teams.value = getTeams()
}

function onTeamChange(val: string) {
  const team = teams.value.find(t => t.id === val)
  form.value.teamName = team?.name || ''
}

function onEnterpriseChange(vals: string[]) {
  form.value.enterpriseNames = vals.map(id => enterprises.find(e => e.id === id)?.name || '')
  form.value.enterpriseIds = vals
}

function showAddModal() {
  isEdit.value = false
  editingId.value = ''
  form.value = { name: '', teamId: '', teamName: '', scheduleName: '', enterpriseIds: [], enterpriseNames: [] }
  isActive.value = true
  modalVisible.value = true
}

function editConfig(record: AuthConfig) {
  isEdit.value = true
  editingId.value = record.id
  form.value = { ...record }
  isActive.value = record.status === 'active'
  modalVisible.value = true
}

function handleSave() {
  const all = getAuthConfigs()
  if (isEdit.value) {
    const idx = all.findIndex(c => c.id === editingId.value)
    if (idx !== -1) all[idx] = { ...all[idx], ...form.value, status: isActive.value ? 'active' : 'inactive' } as AuthConfig
    message.success('更新成功')
  } else {
    const newConfig: AuthConfig = {
      id: 'ac' + Date.now(),
      name: form.value.name!,
      teamId: form.value.teamId!,
      teamName: form.value.teamName!,
      scheduleName: form.value.scheduleName!,
      enterpriseIds: form.value.enterpriseIds || [],
      enterpriseNames: form.value.enterpriseNames || [],
      createTime: new Date().toLocaleString(),
      status: isActive.value ? 'active' : 'inactive',
    }
    all.push(newConfig)
    message.success('新增成功')
  }
  saveAuthConfigs(all)
  configs.value = getAuthConfigs()
  modalVisible.value = false
}

function handleCancel() {
  modalVisible.value = false
}

function deleteConfig(id: string) {
  const all = getAuthConfigs().filter(c => c.id !== id)
  saveAuthConfigs(all)
  configs.value = getAuthConfigs()
  message.success('删除成功')
}
</script>