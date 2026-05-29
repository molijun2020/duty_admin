<template>
  <a-card title="场景列表">
    <template #extra>
      <a-button type="primary" @click="showAddModal">新增场景</a-button>
    </template>
    <a-table :dataSource="scenes" :columns="columns" rowKey="id" :pagination="{ pageSize: 10 }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'status'">
          <a-tag :color="record.status === 'operational' ? 'green' : record.status === 'warning' ? 'orange' : 'red'">
            {{ record.status === 'operational' ? '运行中' : record.status === 'warning' ? '预警' : '异常' }}
          </a-tag>
        </template>
        <template v-if="column.key === 'action'">
          <a-button type="link" @click="router.push(`/enterprise/scenes/mark/${record.id}`)">标识标记</a-button>
          <a-button type="link" @click="router.push(`/enterprise/scenes/data-config/${record.id}`)">数据配置</a-button>
          <a-popconfirm title="确定删除?" @confirm="deleteScene(record.id)">
            <a-button type="link" danger>删除</a-button>
          </a-popconfirm>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="modalVisible" title="新增场景" @ok="handleSave" @cancel="handleCancel">
      <a-form :model="form" layout="vertical">
        <a-form-item label="场景名称" required>
          <a-input v-model:value="form.name" />
        </a-form-item>
        <a-form-item label="场景类型" required>
          <a-select v-model:value="form.type">
            <a-select-option value="fire_control">消防控制室</a-select-option>
            <a-select-option value="pump_room">泵房</a-select-option>
            <a-select-option value="evacuation">疏散通道</a-select-option>
            <a-select-option value="equipment">设备间</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="位置描述">
          <a-input v-model:value="form.location" placeholder="如：A栋1层" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { getScenes, saveScenes } from '@/mock/scenes'
import type { Scene } from '@/mock/scenes'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const columns = [
  { title: '场景名称', dataIndex: 'name', key: 'name' },
  { title: '场景类型', dataIndex: 'typeName', key: 'typeName' },
  { title: '位置描述', dataIndex: 'location', key: 'location' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '操作', key: 'action' },
]

const scenes = ref<Scene[]>([])
const modalVisible = ref(false)
const form = ref<Partial<Scene>>({
  name: '', type: 'fire_control', location: '',
})

onMounted(() => loadData())

function loadData() {
  scenes.value = getScenes().filter(s => s.enterpriseId === userStore.currentUser?.enterpriseId)
}

function showAddModal() {
  form.value = { name: '', type: 'fire_control', location: '' }
  modalVisible.value = true
}

function handleSave() {
  if (!form.value.name) { message.warning('请输入场景名称'); return }
  const all = getScenes()
  const typeMap: Record<string, string> = { fire_control: '消防控制室', pump_room: '泵房', evacuation: '疏散通道', equipment: '设备间' }
  const newScene: Scene = {
    id: 'sc' + Date.now(),
    name: form.value.name!,
    type: form.value.type as Scene['type'],
    typeName: typeMap[form.value.type || 'fire_control'],
    location: form.value.location || '',
    status: 'operational',
    enterpriseId: userStore.currentUser?.enterpriseId || '',
    createTime: new Date().toLocaleString(),
  }
  all.push(newScene)
  saveScenes(all)
  loadData()
  modalVisible.value = false
  message.success('新增成功')
}

function handleCancel() { modalVisible.value = false }

function deleteScene(id: string) {
  const all = getScenes().filter(s => s.id !== id)
  saveScenes(all)
  loadData()
  message.success('删除成功')
}
</script>