<template>
  <a-card title="值守大屏">
    <a-row :gutter="16" style="margin-bottom:24px">
      <a-col :span="6">
        <a-card size="small"><a-statistic title="今日企业" :value="enterpriseCount" /></a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small"><a-statistic title="完成巡检" :value="completeCount" suffix="次" /></a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small"><a-statistic title="当前任务" :value="pendingCount" /></a-card>
      </a-col>
      <a-col :span="6">
        <a-card size="small"><a-statistic title="异常事件" :value="errorCount" value-style="color:red" /></a-card>
      </a-col>
    </a-row>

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
      </template>
    </a-table>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { getDutyRecords } from '@/mock/dutyRecords'
import { getSuperviseData } from '@/mock/superviseData'

const columns = [
  { title: '日期', dataIndex: 'date', key: 'date' },
  { title: '企业', dataIndex: 'enterpriseName', key: 'enterpriseName' },
  { title: '班组', dataIndex: 'teamName', key: 'teamName' },
  { title: '班次', dataIndex: 'shiftType', key: 'shiftType' },
  { title: '负责人', dataIndex: 'leader', key: 'leader' },
  { title: '值班人员', dataIndex: 'members', key: 'members' },
  { title: '值班内容', dataIndex: 'content', key: 'content' },
  { title: '状态', dataIndex: 'status', key: 'status' },
]

const records = ref<any[]>([])

onMounted(() => {
  records.value = getDutyRecords()
})

const todayStr = new Date().toISOString().slice(0, 10)

const enterpriseCount = computed(() => {
  const set = new Set(records.value.map(r => r.enterpriseName).filter(Boolean))
  return set.size || 3
})

const completeCount = computed(() => {
  return records.value.filter(r => r.status === 'normal').length
})

const pendingCount = computed(() => {
  return records.value.length
})

const errorCount = computed(() => {
  return records.value.filter(r => r.status === 'error').length + getSuperviseData().filter(s => s.status === 'pending').length
})
</script>