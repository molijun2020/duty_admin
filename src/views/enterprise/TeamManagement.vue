<template>
  <div>
    <a-card title="班组管理">
      <template #extra>
        <a-button type="primary" @click="showAddModal">新增班组</a-button>
      </template>
      <a-table :dataSource="teams" :columns="columns" rowKey="id" :pagination="{ pageSize: 10 }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'members'">
            <a-tag v-for="m in record.members" :key="m" color="blue" style="margin:2px">{{ m }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" @click="editTeam(record)">编辑</a-button>
            <a-popconfirm title="确定删除该班组?" @confirm="deleteTeam(record.id)">
              <a-button type="link" danger>删除</a-button>
            </a-popconfirm>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal v-model:open="modalVisible" :title="isEdit ? '编辑班组' : '新增班组'" @ok="handleSave" @cancel="handleCancel">
      <a-form :model="form" layout="vertical">
        <a-form-item label="班组名称" required>
          <a-input v-model:value="form.name" />
        </a-form-item>
        <a-form-item label="负责人" required>
          <a-input v-model:value="form.leader" />
        </a-form-item>
        <a-form-item label="联系电话" required>
          <a-input v-model:value="form.phone" />
        </a-form-item>
        <a-form-item label="值班成员" required>
          <a-select mode="tags" v-model:value="form.members" placeholder="输入成员名称后回车添加">
          </a-select>
          <div style="font-size:12px;color:#999;margin-top:4px">输入姓名后按回车键添加成员，点击标签上的 × 可移除</div>
        </a-form-item>
        <a-form-item label="描述">
          <a-textarea v-model:value="form.description" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getTeams, saveTeams } from '@/mock/teams'
import type { Team } from '@/mock/teams'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const columns = [
  { title: '班组名称', dataIndex: 'name', key: 'name' },
  { title: '负责人', dataIndex: 'leader', key: 'leader' },
  { title: '值班成员', dataIndex: 'members', key: 'members' },
  { title: '联系电话', dataIndex: 'phone', key: 'phone' },
  { title: '描述', dataIndex: 'description', key: 'description' },
  { title: '操作', key: 'action' },
]

const teams = ref<Team[]>([])
const modalVisible = ref(false)
const isEdit = ref(false)
const editingId = ref('')
const form = ref<Partial<Team>>({
  name: '', leader: '', phone: '', members: [], description: '',
})

onMounted(() => loadData())

function loadData() {
  teams.value = getTeams().filter(t => t.enterpriseId === userStore.currentUser?.enterpriseId)
}

function showAddModal() {
  isEdit.value = false
  editingId.value = ''
  form.value = { name: '', leader: '', phone: '', members: [], description: '' }
  modalVisible.value = true
}

function editTeam(record: Team) {
  isEdit.value = true
  editingId.value = record.id
  form.value = { ...record, members: [...(record.members || [])] }
  modalVisible.value = true
}

function handleSave() {
  if (!form.value.name || !form.value.leader || !form.value.phone) {
    message.warning('请填写必填项')
    return
  }
  if (!form.value.members || form.value.members.length === 0) {
    message.warning('请至少添加一名值班成员')
    return
  }
  const allTeams = getTeams()
  if (isEdit.value) {
    const idx = allTeams.findIndex(t => t.id === editingId.value)
    if (idx !== -1) allTeams[idx] = { ...allTeams[idx], ...form.value as Team }
    message.success('更新成功')
  } else {
    const newTeam: Team = {
      id: 't' + Date.now(),
      name: form.value.name!,
      leader: form.value.leader!,
      phone: form.value.phone!,
      members: form.value.members!,
      enterpriseId: userStore.currentUser?.enterpriseId || '',
      description: form.value.description || '',
    }
    allTeams.push(newTeam)
    message.success('新增成功')
  }
  saveTeams(allTeams)
  teams.value = getTeams().filter(t => t.enterpriseId === userStore.currentUser?.enterpriseId)
  modalVisible.value = false
}

function handleCancel() { modalVisible.value = false }

function deleteTeam(id: string) {
  const allTeams = getTeams().filter(t => t.id !== id)
  saveTeams(allTeams)
  teams.value = getTeams().filter(t => t.enterpriseId === userStore.currentUser?.enterpriseId)
  message.success('删除成功')
}
</script>