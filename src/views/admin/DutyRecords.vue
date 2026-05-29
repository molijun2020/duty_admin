<template>
  <a-card title="值班记录">
    <a-table :dataSource="records" :columns="columns" rowKey="id" :pagination="{ pageSize: 10 }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'shiftType'">
          <a-tag :color="record.shiftType === 'day' ? 'blue' : 'purple'">{{ record.shiftType === 'day' ? '白班' : '夜班' }}</a-tag>
        </template>
        <template v-if="column.key === 'status'">
          <a-tag :color="record.status === 'normal' ? 'green' : 'red'">{{ record.status === 'normal' ? '正常' : '异常' }}</a-tag>
        </template>
        <template v-if="column.key === 'members'">
          {{ record.members.join('、') }}
        </template>
        <template v-if="column.key === 'action'">
          <a-button type="link" @click="showDetail(record)">详情</a-button>
        </template>
      </template>
    </a-table>

    <a-modal v-model:open="detailVisible" title="值班记录详情" footer null>
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="日期">{{ currentRecord?.date }}</a-descriptions-item>
        <a-descriptions-item label="班组">{{ currentRecord?.teamName }}</a-descriptions-item>
        <a-descriptions-item label="班次">{{ currentRecord?.shiftType === 'day' ? '白班' : '夜班' }}</a-descriptions-item>
        <a-descriptions-item label="负责人">{{ currentRecord?.leader }}</a-descriptions-item>
        <a-descriptions-item label="值班人员">{{ currentRecord?.members.join('、') }}</a-descriptions-item>
        <a-descriptions-item label="值班内容">{{ currentRecord?.content }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="currentRecord?.status === 'normal' ? 'green' : 'red'">{{ currentRecord?.status === 'normal' ? '正常' : '异常' }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="备注">{{ currentRecord?.remark || '无' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getDutyRecords } from '@/mock/dutyRecords'
import type { DutyRecord } from '@/mock/dutyRecords'

const columns = [
  { title: '日期', dataIndex: 'date', key: 'date' },
  { title: '班组', dataIndex: 'teamName', key: 'teamName' },
  { title: '班次', dataIndex: 'shiftType', key: 'shiftType' },
  { title: '负责人', dataIndex: 'leader', key: 'leader' },
  { title: '值班人员', dataIndex: 'members', key: 'members' },
  { title: '值班内容', dataIndex: 'content', key: 'content' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'action' },
]

const records = ref<DutyRecord[]>([])
const detailVisible = ref(false)
const currentRecord = ref<DutyRecord | null>(null)

onMounted(() => {
  records.value = getDutyRecords()
})

function showDetail(record: DutyRecord) {
  currentRecord.value = record
  detailVisible.value = true
}
</script>