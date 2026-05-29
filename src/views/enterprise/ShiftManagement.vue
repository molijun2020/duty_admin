<template>
  <a-card title="班次管理">
    <template #extra>
      <a-button type="primary" @click="showAddModal">新增班次</a-button>
    </template>
    <a-table :dataSource="shifts" :columns="columns" rowKey="id" :pagination="{ pageSize: 10 }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'color'">
          <span :style="{ display:'inline-block', width:'16px', height:'16px', borderRadius:'50%', background: colorMap[record.color] || '#ccc', verticalAlign:'middle', marginRight:'6px' }"></span>
          <span>{{ record.color === 'blue' ? '白班' : record.color === 'orange' ? '中班' : record.color === 'purple' ? '夜班' : record.color }}</span>
        </template>
        <template v-else-if="column.key === 'scope'">
          <a-tag :color="record.enterpriseId === '' ? 'blue' : 'green'">
            {{ record.enterpriseId === '' ? '系统预置' : '自定义' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'action'">
          <template v-if="record.enterpriseId !== ''">
            <a-button type="link" @click="editShift(record)">编辑</a-button>
            <a-popconfirm title="确定删除该班次?" @confirm="deleteShift(record.id)">
              <a-button type="link" danger>删除</a-button>
            </a-popconfirm>
          </template>
          <template v-else>
            <span style="color:#999;font-size:12px">系统预置，不可编辑</span>
          </template>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="modalVisible" :title="isEdit ? '编辑班次' : '新增班次'" @ok="handleSave" @cancel="handleCancel">
      <a-form :model="form" layout="vertical">
        <a-form-item label="班次名称" required>
          <a-input v-model:value="form.name" placeholder="如：白班" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="开始时间" required>
              <a-time-picker v-model:value="form.startTime" format="HH:mm" value-format="HH:mm" style="width:100%" placeholder="开始时间" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="结束时间" required>
              <a-time-picker v-model:value="form.endTime" format="HH:mm" value-format="HH:mm" style="width:100%" placeholder="结束时间" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="展示颜色" required>
          <a-radio-group v-model:value="form.color">
            <a-radio value="blue"><span :style="{ display:'inline-block', width:'12px', height:'12px', borderRadius:'50%', background:'#1890ff', marginRight:'4px' }"></span>蓝色（白班）</a-radio>
            <a-radio value="orange"><span :style="{ display:'inline-block', width:'12px', height:'12px', borderRadius:'50%', background:'#fa8c16', marginRight:'4px' }"></span>橙色（中班）</a-radio>
            <a-radio value="purple"><span :style="{ display:'inline-block', width:'12px', height:'12px', borderRadius:'50%', background:'#722ed1', marginRight:'4px' }"></span>紫色（夜班）</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="排序权重">
          <a-input-number v-model:value="form.sortOrder" :min="1" :max="99" style="width:100%" placeholder="越小越靠前" />
        </a-form-item>
        <a-form-item label="描述">
          <a-textarea v-model:value="form.description" :rows="3" placeholder="班次说明" />
        </a-form-item>
      </a-form>
    </a-modal>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getShifts, saveShifts } from '@/mock/shifts'
import { useUserStore } from '@/store/user'
import type { Shift } from '@/mock/shifts'

const userStore = useUserStore()
const enterpriseId = userStore.currentUser?.enterpriseId || ''

const colorMap: Record<string, string> = {
  blue: '#1890ff',
  orange: '#fa8c16',
  purple: '#722ed1',
}

const columns = [
  { title: '班次名称', dataIndex: 'name', key: 'name', width: 120 },
  { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 100 },
  { title: '结束时间', dataIndex: 'endTime', key: 'endTime', width: 100 },
  { title: '展示颜色', key: 'color', width: 120 },
  { title: '描述', dataIndex: 'description', key: 'description' },
  { title: '来源', key: 'scope', width: 100 },
  { title: '排序', dataIndex: 'sortOrder', key: 'sortOrder', width: 60 },
  { title: '操作', key: 'action', width: 140, fixed: 'right' },
]

const shifts = ref<Shift[]>([])
const modalVisible = ref(false)
const isEdit = ref(false)
const editingId = ref('')
const form = ref<Partial<Shift>>({
  name: '',
  startTime: '08:00',
  endTime: '16:00',
  color: 'blue',
  description: '',
  enterpriseId: '',
  sortOrder: 1,
})

onMounted(() => loadData())

function loadData() {
  shifts.value = getShifts(enterpriseId)
}

function showAddModal() {
  isEdit.value = false
  editingId.value = ''
  form.value = {
    name: '',
    startTime: '08:00',
    endTime: '16:00',
    color: 'blue',
    description: '',
    enterpriseId: enterpriseId,
    sortOrder: shifts.value.length + 1,
  }
  modalVisible.value = true
}

function editShift(record: Shift) {
  // 系统预置班次不可编辑
  if (record.enterpriseId === '') {
    message.warning('系统预置班次不可编辑')
    return
  }
  isEdit.value = true
  editingId.value = record.id
  form.value = { ...record }
  modalVisible.value = true
}

function handleSave() {
  if (!form.value.name) { message.warning('请输入班次名称'); return }
  if (!form.value.startTime) { message.warning('请选择开始时间'); return }
  if (!form.value.endTime) { message.warning('请选择结束时间'); return }

  const all = getShifts()
  if (isEdit.value) {
    const idx = all.findIndex(s => s.id === editingId.value)
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...form.value } as Shift
    }
    message.success('更新成功')
  } else {
    const newShift: Shift = {
      id: 'shift' + Date.now(),
      name: form.value.name!,
      startTime: form.value.startTime!,
      endTime: form.value.endTime!,
      color: form.value.color || 'blue',
      enterpriseId: enterpriseId,
      description: form.value.description || '',
      sortOrder: form.value.sortOrder || 1,
    }
    all.push(newShift)
    message.success('新增成功')
  }
  saveShifts(all)
  loadData()
  modalVisible.value = false
}

function handleCancel() {
  modalVisible.value = false
}

function deleteShift(id: string) {
  const all = getShifts().filter(s => s.id !== id)
  saveShifts(all)
  loadData()
  message.success('删除成功')
}
</script>