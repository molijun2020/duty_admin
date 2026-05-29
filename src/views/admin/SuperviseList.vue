<template>
  <a-card title="值守督办">
    <template #extra>
      <a-button type="primary" @click="showSendModal">
        <template #icon><PlusOutlined /></template>发送督办
      </a-button>
    </template>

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
        <template v-if="column.key === 'method'">
          <a-tag v-if="record.method === 'phone'" color="blue">
            <template #icon><PhoneOutlined /></template>电话督办
          </a-tag>
          <a-tag v-else-if="record.method === 'sms'" color="purple">
            <template #icon><MessageOutlined /></template>短信通知
          </a-tag>
          <a-tag v-else color="green">
            <template #icon><NotificationOutlined /></template>系统督办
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
          <a-button v-if="record.replyContent" type="link" @click="showReply(record)">查看回复</a-button>
          <a-button v-if="record.status === 'overdue'" type="link" danger @click="handleResend(record)">
            <template #icon><ReloadOutlined /></template>重新督办
          </a-button>
        </template>
      </template>
    </a-table>

    <!-- 发送督办弹窗 -->
    <a-modal v-model:open="sendModalVisible" title="发送督办" @ok="handleSend" :confirmLoading="sending" width="720px">
      <a-form layout="vertical">
        <a-form-item label="指派企业" required>
          <a-select
            v-model:value="selectedEnterpriseIds"
            mode="multiple"
            placeholder="请选择企业（可多选）"
            @change="onEnterprisesChange"
          >
            <a-select-option v-for="ent in enterprises" :key="ent.id" :value="ent.id">
              {{ ent.name }}
            </a-select-option>
          </a-select>
          <div style="color:#999;font-size:12px;margin-top:4px">已选择 {{ selectedEnterpriseIds.length }} 家企业</div>
        </a-form-item>

        <!-- 每家企业独立选择督办方式（卡片形式，2列网格） -->
        <div v-if="enterpriseMethods.length > 0" style="margin-bottom:16px">
          <div style="font-weight:500;margin-bottom:8px;color:rgba(0,0,0,0.85)">督办方式 <span style="color:#ff4d4f">*</span></div>
          <div class="enterprise-method-grid">
            <div
              v-for="(item, idx) in enterpriseMethods"
              :key="item.enterpriseId"
              class="enterprise-method-card"
            >
              <div class="emc-header">
                <TagOutlined style="margin-right:6px;color:#1890ff" />
                <span class="emc-enterprise-name">{{ item.enterpriseName }}</span>
                <a-tag v-if="item.method === 'phone'" color="blue" style="margin-left:8px">
                  <PhoneOutlined /> 电话督办
                </a-tag>
                <a-tag v-else-if="item.method === 'sms'" color="purple" style="margin-left:8px">
                  <MessageOutlined /> 短信通知
                </a-tag>
                <a-tag v-else color="green" style="margin-left:8px">
                  <NotificationOutlined /> 系统督办
                </a-tag>
              </div>
              <div class="emc-methods">
                <div
                  class="method-option"
                  :class="{ active: item.method === 'phone' }"
                  @click="item.method = 'phone'"
                >
                  <PhoneOutlined class="mo-icon" />
                  <div class="mo-title">电话督办</div>
                  <div class="mo-desc">拨打电话至企业值班室</div>
                </div>
                <div
                  class="method-option"
                  :class="{ active: item.method === 'sms' }"
                  @click="item.method = 'sms'"
                >
                  <MessageOutlined class="mo-icon" />
                  <div class="mo-title">短信通知</div>
                  <div class="mo-desc">发送系统短信至企业负责人</div>
                </div>
                <div
                  class="method-option"
                  :class="{ active: item.method === 'system' }"
                  @click="item.method = 'system'"
                >
                  <NotificationOutlined class="mo-icon" />
                  <div class="mo-title">系统督办</div>
                  <div class="mo-desc">下达整改通知至企业系统</div>
                </div>
              </div>
              <div v-if="item.method === 'phone'" class="emc-info" style="background:#f0f5ff">
                <a-descriptions :column="1" size="small">
                  <a-descriptions-item label="值班室">{{ enterpriseContacts[item.enterpriseId]?.name || '—' }}</a-descriptions-item>
                  <a-descriptions-item label="联系电话">
                    <a-typography-text copyable>{{ enterpriseContacts[item.enterpriseId]?.phone || '—' }}</a-typography-text>
                  </a-descriptions-item>
                </a-descriptions>
              </div>
              <div v-if="item.method === 'sms'" class="emc-info" style="background:#f9f0ff">
                <a-descriptions :column="1" size="small">
                  <a-descriptions-item label="收信人">{{ enterpriseContacts[item.enterpriseId]?.name || '—' }}</a-descriptions-item>
                  <a-descriptions-item label="手机号码">
                    <a-typography-text copyable>{{ enterpriseContacts[item.enterpriseId]?.phone || '—' }}</a-typography-text>
                  </a-descriptions-item>
                </a-descriptions>
              </div>
            </div>
          </div>
        </div>

        <a-form-item label="督办标题" required>
          <a-input v-model:value="sendTitle" placeholder="请输入督办标题" />
        </a-form-item>
        <a-form-item label="督办内容" required>
          <a-textarea v-model:value="sendContent" :rows="4" placeholder="请输入督办内容" />
        </a-form-item>
        <a-form-item label="反馈截止时间">
          <a-date-picker
            v-model:value="sendDeadline"
            show-time
            placeholder="请选择截止时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm"
          />
          <div style="color:#999;font-size:12px;margin-top:4px">留空表示不设截止时间</div>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 拨打电话模拟弹窗 -->
    <a-modal v-model:open="callingVisible" title="电话督办" :footer="null" width="500px" :closable="false" :maskClosable="false">
      <div class="calling-container">
        <div class="calling-icon">
          <PhoneOutlined />
        </div>
        <div class="calling-number">{{ getEnterpriseContact(callingEnterpriseId)?.phone || '—' }}</div>
        <div class="calling-name">{{ getEnterpriseContact(callingEnterpriseId)?.name || '—' }} ({{ getEnterpriseName(callingEnterpriseId) }})</div>
        <div class="calling-status">{{ callingStatus }}</div>
        <div v-if="callingStatus === '通话中...'" class="calling-timer">{{ callingTimer }}s</div>
        <div class="calling-actions">
          <a-button v-if="callingStatus === '拨号中...'" type="primary" shape="circle" size="large" :icon="h(LoadingOutlined)" disabled />
          <a-button v-else-if="callingStatus === '通话中...'" danger shape="circle" size="large" @click="endCall">
            <template #icon><PhoneOutlined /></template>
          </a-button>
          <a-button v-else type="primary" shape="circle" size="large" @click="closeCallModal">
            <template #icon><CheckOutlined /></template>
          </a-button>
        </div>
        <div v-if="callingStatus === '通话中...'" class="call-hint">点击红色挂断按钮结束通话</div>
        <div v-else-if="callingStatus === '通话已结束'" class="call-hint">电话督办已完成</div>
        <div v-else class="call-hint">正在拨号，请稍候...</div>
      </div>
    </a-modal>

    <!-- 发送短信模拟弹窗 -->
    <a-modal v-model:open="sendingSmsVisible" title="短信通知" @ok="handleConfirmSms" :confirmLoading="smsSending" width="550px">
      <div style="margin-bottom:16px">
        <a-descriptions :column="1" size="small">
          <a-descriptions-item label="收信人">{{ getEnterpriseContact(smsEnterpriseId)?.name || '—' }}</a-descriptions-item>
          <a-descriptions-item label="企业">{{ getEnterpriseName(smsEnterpriseId) }}</a-descriptions-item>
          <a-descriptions-item label="手机号码">{{ getEnterpriseContact(smsEnterpriseId)?.phone || '—' }}</a-descriptions-item>
        </a-descriptions>
      </div>
      <a-form layout="vertical">
        <a-form-item label="短信内容">
          <a-textarea v-model:value="smsContent" :rows="5" :maxlength="200" show-count placeholder="请输入短信内容" />
        </a-form-item>
      </a-form>
      <div v-if="smsRemainingCount > 0" style="color:#999;font-size:12px;text-align:right">
        还有 {{ smsRemainingCount }} 家企业待发送短信
      </div>
    </a-modal>

    <!-- 督办详情弹窗 -->
    <a-modal v-model:open="detailVisible" title="督办详情" :footer="null" width="700px">
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="督办标题">{{ currentItem?.title }}</a-descriptions-item>
        <a-descriptions-item label="督办内容">{{ currentItem?.content }}</a-descriptions-item>
        <a-descriptions-item label="督办方式">
          <a-tag v-if="currentItem?.method === 'phone'" color="blue">
            <template #icon><PhoneOutlined /></template>电话督办
          </a-tag>
          <a-tag v-else-if="currentItem?.method === 'sms'" color="purple">
            <template #icon><MessageOutlined /></template>短信通知
          </a-tag>
          <a-tag v-else color="green">
            <template #icon><NotificationOutlined /></template>系统督办
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="指派企业">{{ currentItem?.enterpriseName }}</a-descriptions-item>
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

    <!-- 查看回复弹窗 -->
    <a-modal v-model:open="replyVisible" title="企业回复" :footer="null" width="700px">
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="督办标题">{{ replyItem?.title }}</a-descriptions-item>
        <a-descriptions-item label="督办内容">{{ replyItem?.content }}</a-descriptions-item>
        <a-descriptions-item label="督办方式">
          <a-tag v-if="replyItem?.method === 'phone'" color="blue">
            <template #icon><PhoneOutlined /></template>电话督办
          </a-tag>
          <a-tag v-else-if="replyItem?.method === 'sms'" color="purple">
            <template #icon><MessageOutlined /></template>短信通知
          </a-tag>
          <a-tag v-else color="green">
            <template #icon><NotificationOutlined /></template>系统督办
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="指派企业">{{ replyItem?.enterpriseName }}</a-descriptions-item>
        <a-descriptions-item label="发送时间">{{ replyItem?.createdAt }}</a-descriptions-item>
        <a-descriptions-item label="反馈截止时间">
          <span v-if="replyItem?.replyDeadline" :style="{ color: replyItem?.status === 'overdue' ? '#f5222d' : '#faad14' }">{{ replyItem?.replyDeadline }}</span>
          <span v-else>未设置</span>
        </a-descriptions-item>
      </a-descriptions>
      <a-divider />
      <h4>企业回复内容</h4>
      <a-card style="background:#f6f8fa;margin-bottom:12px">
        <div>{{ replyItem?.replyContent }}</div>
        <div style="color:#999;font-size:12px;margin-top:8px">回复时间：{{ replyItem?.replyAt }}</div>
      </a-card>
    </a-modal>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted, h, computed } from 'vue'
import {
  PlusOutlined, PhoneOutlined, MessageOutlined, NotificationOutlined,
  CheckOutlined, LoadingOutlined, ClockCircleOutlined, TagOutlined,
  ReloadOutlined, ExclamationCircleOutlined, CheckCircleOutlined
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { getSuperviseData, addSuperviseItem, saveSuperviseData } from '@/mock/superviseData'
import { enterprises } from '@/mock/users'
import type { SuperviseItem } from '@/mock/superviseData'

/** 企业联系人信息（模拟数据） */
interface EnterpriseContact {
  name: string
  phone: string
}

const enterpriseContacts: Record<string, EnterpriseContact> = {
  e1: { name: '张经理', phone: '138-0001-0001' },
  e2: { name: '李经理', phone: '138-0002-0002' },
  e3: { name: '王经理', phone: '138-0003-0003' },
}

function getEnterpriseName(id: string): string {
  return enterprises.find(e => e.id === id)?.name || ''
}

function getEnterpriseContact(id: string): EnterpriseContact | undefined {
  return enterpriseContacts[id]
}

/** 每家企业选择的督办方式 */
interface EnterpriseMethod {
  enterpriseId: string
  enterpriseName: string
  method: 'phone' | 'sms' | 'system'
}

/** 判断是否超时 */
function isOverdue(item: SuperviseItem): boolean {
  if (item.status !== 'pending') return false
  if (!item.replyDeadline) return false
  const now = new Date()
  const deadline = new Date(item.replyDeadline.replace(' ', 'T'))
  return now > deadline
}

/** 更新超时状态 */
function updateOverdueStatus() {
  const allData = getSuperviseData()
  let changed = false
  allData.forEach(item => {
    if (isOverdue(item) && item.status === 'pending') {
      item.status = 'overdue'
      changed = true
    }
  })
  if (changed) {
    saveSuperviseData(allData)
  }
  data.value = allData
}

const columns = [
  { title: '督办标题', dataIndex: 'title', key: 'title' },
  { title: '督办方式', dataIndex: 'method', key: 'method' },
  { title: '指派企业', dataIndex: 'enterpriseName', key: 'enterpriseName' },
  { title: '发送时间', dataIndex: 'createdAt', key: 'createdAt' },
  { title: '反馈截止', dataIndex: 'replyDeadline', key: 'deadline' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'action' },
]

const data = ref<SuperviseItem[]>([])
const detailVisible = ref(false)
const currentItem = ref<SuperviseItem | null>(null)
const replyVisible = ref(false)
const replyItem = ref<SuperviseItem | null>(null)

// 发送督办相关
const sendModalVisible = ref(false)
const sending = ref(false)
const selectedEnterpriseIds = ref<string[]>([])
const enterpriseMethods = ref<EnterpriseMethod[]>([])
const sendTitle = ref('')
const sendContent = ref('')
const sendDeadline = ref<string | undefined>(undefined)

function onEnterprisesChange(vals: string[]) {
  const oldMap = new Map(enterpriseMethods.value.map(e => [e.enterpriseId, e]))
  enterpriseMethods.value = vals.map((id: string) => {
    const old = oldMap.get(id)
    return old || {
      enterpriseId: id,
      enterpriseName: getEnterpriseName(id),
      method: 'system' as 'phone' | 'sms' | 'system',
    }
  })
}

function showSendModal() {
  selectedEnterpriseIds.value = []
  enterpriseMethods.value = []
  sendTitle.value = ''
  sendContent.value = ''
  sendDeadline.value = undefined
  sendModalVisible.value = true
}

// ====== 重新督办 ======
function handleResend(item: SuperviseItem) {
  // 预填信息：选中该企业、标题、内容、截止时间
  selectedEnterpriseIds.value = [item.enterpriseId]
  enterpriseMethods.value = [{
    enterpriseId: item.enterpriseId,
    enterpriseName: item.enterpriseName,
    method: item.method || 'system',
  }]
  sendTitle.value = `【加急】${item.title}`
  sendContent.value = item.content + '\n（此督办已超时，请尽快处理！）'
  sendDeadline.value = undefined
  sendModalVisible.value = true
  message.info(`正在重新督办：${item.enterpriseName}`)
}

// ====== 电话督办相关 ======
const callingVisible = ref(false)
const callingEnterpriseId = ref('')
const callingTimer = ref(0)
const callingStatus = ref('拨号中...')
let callingTimerInterval: ReturnType<typeof setInterval> | null = null

const phoneQueue = ref<{ enterpriseId: string; enterpriseName: string }[]>([])

function startCall(enterpriseId: string) {
  callingEnterpriseId.value = enterpriseId
  callingTimer.value = 0
  callingStatus.value = '拨号中...'
  callingVisible.value = true
  setTimeout(() => {
    if (callingVisible.value) {
      callingStatus.value = '通话中...'
      callingTimerInterval = setInterval(() => {
        callingTimer.value++
      }, 1000)
    }
  }, 2000)
}

function endCall() {
  if (callingTimerInterval) {
    clearInterval(callingTimerInterval)
    callingTimerInterval = null
  }
  callingStatus.value = '通话已结束'
}

function closeCallModal() {
  if (callingTimerInterval) {
    clearInterval(callingTimerInterval)
    callingTimerInterval = null
  }
  callingVisible.value = false
  callingStatus.value = '拨号中...'
  callingTimer.value = 0
  processNextPhone()
}

function processNextPhone() {
  if (phoneQueue.value.length > 0) {
    const next = phoneQueue.value.shift()!
    startCall(next.enterpriseId)
  }
}

// ====== 短信通知相关 ======
const sendingSmsVisible = ref(false)
const smsSending = ref(false)
const smsContent = ref('')
const smsEnterpriseId = ref('')
const smsRemainingCount = ref(0)
const smsPendingTitle = ref('')
const smsPendingDeadline = ref<string | undefined>(undefined)
const smsQueue = ref<{ enterpriseId: string; enterpriseName: string }[]>([])

// ====== 发送处理 ======
function getTimeStr(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

function handleSend() {
  if (selectedEnterpriseIds.value.length === 0) {
    message.warning('请选择至少一家指派企业')
    return
  }
  if (!sendTitle.value || !sendContent.value) {
    message.warning('请填写督办标题和内容')
    return
  }

  sending.value = true

  const phoneItems: EnterpriseMethod[] = []
  const smsItems: EnterpriseMethod[] = []
  const systemItems: EnterpriseMethod[] = []

  enterpriseMethods.value.forEach((em) => {
    if (em.method === 'phone') phoneItems.push(em)
    else if (em.method === 'sms') smsItems.push(em)
    else systemItems.push(em)
  })

  systemItems.forEach((em) => {
    const newItem = createItem(em.enterpriseId, em.enterpriseName, 'system')
    addSuperviseItem(newItem)
  })

  phoneItems.forEach((em) => {
    const newItem = createItem(em.enterpriseId, em.enterpriseName, 'phone')
    addSuperviseItem(newItem)
  })

  smsItems.forEach((em) => {
    const newItem = createItem(em.enterpriseId, em.enterpriseName, 'sms')
    addSuperviseItem(newItem)
  })

  updateOverdueStatus()
  sendModalVisible.value = false
  sending.value = false

  if (phoneItems.length > 0 && smsItems.length === 0) {
    phoneQueue.value = phoneItems.map(em => ({ enterpriseId: em.enterpriseId, enterpriseName: em.enterpriseName }))
    const first = phoneQueue.value.shift()!
    startCall(first.enterpriseId)
    message.success(`已发起 ${phoneItems.length} 家电话督办`)
  } else if (smsItems.length > 0 && phoneItems.length === 0) {
    processSmsQueue(smsItems)
    message.success(`已向 ${smsItems.length} 家企业发送短信通知`)
  } else if (phoneItems.length > 0 && smsItems.length > 0) {
    phoneQueue.value = phoneItems.map(em => ({ enterpriseId: em.enterpriseId, enterpriseName: em.enterpriseName }))
    const first = phoneQueue.value.shift()!
    startCall(first.enterpriseId)
    message.success(`已发起 ${phoneItems.length} 家电话督办，${smsItems.length} 家短信通知待发送`)
  } else {
    message.success(`已向 ${systemItems.length} 家企业下达整改通知`)
  }
}

function createItem(entId: string, entName: string, method: 'phone' | 'sms' | 'system'): SuperviseItem {
  return {
    id: 'sp' + Date.now() + '_' + entId,
    title: sendTitle.value,
    content: sendContent.value,
    enterpriseId: entId,
    enterpriseName: entName,
    status: 'pending',
    createdAt: getTimeStr(),
    createdBy: '总管理值班员',
    method: method,
    replyDeadline: sendDeadline.value || undefined,
  }
}

function processSmsQueue(items: EnterpriseMethod[]) {
  if (items.length === 0) return
  smsQueue.value = items.map(em => ({ enterpriseId: em.enterpriseId, enterpriseName: em.enterpriseName }))
  openNextSms()
}

function openNextSms() {
  if (smsQueue.value.length === 0) {
    sendingSmsVisible.value = false
    return
  }
  const item = smsQueue.value.shift()!
  smsEnterpriseId.value = item.enterpriseId
  smsContent.value = `【消防值守监管】${sendTitle.value}\n${sendContent.value}\n——总管理值班中心`
  smsPendingTitle.value = sendTitle.value
  smsPendingDeadline.value = sendDeadline.value || undefined
  smsRemainingCount.value = smsQueue.value.length
  sendingSmsVisible.value = true
}

function handleConfirmSms() {
  if (!smsContent.value) {
    message.warning('请输入短信内容')
    return
  }
  smsSending.value = true
  const ent = enterprises.find(e => e.id === smsEnterpriseId.value)
  const allData = getSuperviseData()
  const targets = allData.filter(d => d.enterpriseId === smsEnterpriseId.value && d.method === 'sms' && d.status === 'pending')
  if (targets.length > 0) {
    const last = targets[targets.length - 1]
    last.content = smsContent.value
  }
  if (targets.length === 0) {
    const newItem: SuperviseItem = {
      id: 'sp' + Date.now() + '_' + smsEnterpriseId.value,
      title: smsPendingTitle.value || '短信通知',
      content: smsContent.value,
      enterpriseId: smsEnterpriseId.value,
      enterpriseName: ent?.name || '',
      status: 'pending',
      createdAt: getTimeStr(),
      createdBy: '总管理值班员',
      method: 'sms',
      replyDeadline: smsPendingDeadline.value || undefined,
    }
    allData.push(newItem)
  }
  saveSuperviseData(allData)
  updateOverdueStatus()
  smsSending.value = false
  sendingSmsVisible.value = false
  message.success(`短信已发送至 ${ent?.name}`)
  if (smsQueue.value.length > 0) {
    setTimeout(() => {
      openNextSms()
    }, 500)
  }
}

function showDetail(item: SuperviseItem) {
  currentItem.value = item
  detailVisible.value = true
}

function showReply(item: SuperviseItem) {
  replyItem.value = item
  replyVisible.value = true
}

onMounted(() => {
  updateOverdueStatus()
  // 每30秒检查一次超时
  setInterval(() => {
    updateOverdueStatus()
  }, 30000)
})
</script>

<style scoped>
/* 企业督办方式卡片网格：2列 */
.enterprise-method-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
/* 企业督办方式卡片 */
.enterprise-method-card {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px 16px;
  background: #fafafa;
  transition: all 0.3s;
}
.enterprise-method-card:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.08);
}
.emc-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
}
.emc-enterprise-name {
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}
.emc-methods {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.method-option {
  flex: 1;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  padding: 10px 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.25s;
  background: #fff;
}
.method-option:hover {
  border-color: #1890ff;
  box-shadow: 0 1px 4px rgba(24, 144, 255, 0.1);
}
.method-option.active {
  border-color: #1890ff;
  background: #e6f7ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
}
.method-option .mo-icon {
  font-size: 20px;
  display: block;
  margin-bottom: 4px;
  color: #999;
}
.method-option.active .mo-icon {
  color: #1890ff;
}
.method-option .mo-title {
  font-weight: 500;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.85);
  margin-bottom: 2px;
}
.method-option .mo-desc {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.35);
}
.emc-info {
  border-radius: 4px;
  padding: 8px 12px;
  margin-top: 4px;
}

/* 呼叫弹窗样式 */
.calling-container {
  text-align: center;
  padding: 20px 0;
}
.calling-icon {
  font-size: 64px;
  color: #1890ff;
  margin-bottom: 16px;
  animation: pulse 1.5s ease-in-out infinite;
}
.calling-number {
  font-size: 24px;
  font-weight: bold;
  color: rgba(0, 0, 0, 0.85);
  margin-bottom: 8px;
  letter-spacing: 2px;
}
.calling-name {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.45);
  margin-bottom: 16px;
}
.calling-status {
  font-size: 16px;
  color: #1890ff;
  margin-bottom: 8px;
}
.calling-timer {
  font-size: 32px;
  font-weight: 600;
  color: #f5222d;
  margin-bottom: 24px;
  font-variant-numeric: tabular-nums;
}
.calling-actions {
  margin-bottom: 16px;
}
.calling-actions button {
  width: 56px;
  height: 56px;
  font-size: 24px;
}
.call-hint {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.35);
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
}

.no-deadline {
  color: rgba(0, 0, 0, 0.25);
}
</style>