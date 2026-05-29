<template>
  <a-card title="值守督办">
    <a-table :dataSource="data" :columns="columns" rowKey="id" :pagination="{ pageSize: 10 }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'status'">
          <a-tag v-if="record.status === 'pending'" color="orange">
            <template #icon><ClockCircleOutlined /></template>待反馈
          </a-tag>
          <a-tag v-else-if="record.status === 'overdue'" color="red">
            <template #icon><ExclamationCircleOutlined /></template>超时
          </a-tag>
          <a-tag v-else color="green">
            <template #icon><CheckCircleOutlined /></template>已反馈
          </a-tag>
        </template>
        <template v-if="column.key === 'deadline'">
          <span v-if="record.replyDeadline" :style="{ color: record.status === 'overdue' ? '#f5222d' : '#faad14' }">
            <ClockCircleOutlined /> {{ record.replyDeadline }}
          </span>
          <span v-else class="no-deadline">—</span>
        </template>
        <template v-if="column.key === 'action'">
          <a-button type="link" @click="showDetail(record)">详情</a-button>
          <a-button v-if="record.status === 'pending'" type="link" style="color:#52c41a" @click="showReplyModal(record)">回复反馈</a-button>
          <a-button v-else type="link" @click="showReplyView(record)">查看回复</a-button>
        </template>
      </template>
    </a-table>

    <!-- 督办详情弹窗 -->
    <a-modal v-model:open="detailVisible" title="督办详情" footer null width="700px">
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="督办标题">{{ currentItem?.title }}</a-descriptions-item>
        <a-descriptions-item label="督办内容">{{ currentItem?.content }}</a-descriptions-item>
        <a-descriptions-item label="发送时间">{{ currentItem?.createdAt }}</a-descriptions-item>
        <a-descriptions-item label="发送人">{{ currentItem?.createdBy }}</a-descriptions-item>
        <a-descriptions-item label="反馈截止时间">
          <span v-if="currentItem?.replyDeadline" :style="{ color: currentItem?.status === 'overdue' ? '#f5222d' : '#faad14' }">{{ currentItem?.replyDeadline }}</span>
          <span v-else>未设置</span>
        </a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag v-if="currentItem?.status === 'overdue'" color="red">超时</a-tag>
          <a-tag v-else-if="currentItem?.status === 'pending'" color="orange">待反馈</a-tag>
          <a-tag v-else color="green">已反馈</a-tag>
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <!-- 回复反馈弹窗 -->
    <a-modal v-model:open="replyModalVisible" title="回复反馈" @ok="handleReply" :confirmLoading="replying" width="700px">
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="督办标题">{{ replyingItem?.title }}</a-descriptions-item>
        <a-descriptions-item label="督办内容">{{ replyingItem?.content }}</a-descriptions-item>
        <a-descriptions-item label="发送时间">{{ replyingItem?.createdAt }}</a-descriptions-item>
      </a-descriptions>
      <a-divider />
      <a-form layout="vertical">
        <a-form-item label="反馈内容" required>
          <a-textarea v-model:value="replyContent" :rows="4" placeholder="请填写处理情况和反馈内容" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 查看已回复内容弹窗 -->
    <a-modal v-model:open="replyViewVisible" title="已回复内容" footer null width="700px">
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="督办标题">{{ replyViewItem?.title }}</a-descriptions-item>
        <a-descriptions-item label="督办内容">{{ replyViewItem?.content }}</a-descriptions-item>
        <a-descriptions-item label="发送时间">{{ replyViewItem?.createdAt }}</a-descriptions-item>
      </a-descriptions>
      <a-divider />
      <h4>反馈内容</h4>
      <a-card style="background:#f6f8fa;margin-bottom:12px">
        <div>{{ replyViewItem?.replyContent }}</div>
        <div style="color:#999;font-size:12px;margin-top:8px">回复时间：{{ replyViewItem?.replyAt }}</div>
      </a-card>
    </a-modal>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { getSuperviseData, updateSuperviseItem } from '@/mock/superviseData'
import { useUserStore } from '@/store/user'
import type { SuperviseItem } from '@/mock/superviseData'

const userStore = useUserStore()

const columns = [
  { title: '督办标题', dataIndex: 'title', key: 'title' },
  { title: '发送时间', dataIndex: 'createdAt', key: 'createdAt' },
  { title: '发送人', dataIndex: 'createdBy', key: 'createdBy' },
  { title: '反馈截止', dataIndex: 'replyDeadline', key: 'deadline' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'action' },
]

const allData = ref<SuperviseItem[]>([])

// 只显示当前企业的督办
const data = computed(() => {
  const enterpriseId = userStore.currentUser?.enterpriseId
  if (!enterpriseId) return []
  return allData.value.filter(item => item.enterpriseId === enterpriseId)
})

const detailVisible = ref(false)
const currentItem = ref<SuperviseItem | null>(null)

// 回复相关
const replyModalVisible = ref(false)
const replying = ref(false)
const replyingItem = ref<SuperviseItem | null>(null)
const replyContent = ref('')

// 查看回复
const replyViewVisible = ref(false)
const replyViewItem = ref<SuperviseItem | null>(null)

function showDetail(item: SuperviseItem) {
  currentItem.value = item
  detailVisible.value = true
}

function showReplyModal(item: SuperviseItem) {
  replyingItem.value = item
  replyContent.value = ''
  replyModalVisible.value = true
}

function handleReply() {
  if (!replyContent.value || !replyingItem.value) return
  replying.value = true
  const now = new Date()
  const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  updateSuperviseItem(replyingItem.value.id, {
    status: 'replied',
    replyContent: replyContent.value,
    replyAt: timeStr,
  })
  allData.value = getSuperviseData()
  replying.value = false
  replyModalVisible.value = false
}

function showReplyView(item: SuperviseItem) {
  replyViewItem.value = item
  replyViewVisible.value = true
}

onMounted(() => {
  allData.value = getSuperviseData()
})
</script>