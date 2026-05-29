<template>
  <div class="card-config-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>卡片配置</h2>
    </div>

    <!-- 左右分栏布局 -->
    <div class="split-layout">
      <!-- 左侧：企业列表 -->
      <div class="left-panel">
        <div class="panel-title">企业列表</div>
        <div class="enterprise-list">
          <div
            v-for="e in enterprises"
            :key="e.id"
            class="enterprise-item"
            :class="{ active: selectedEnterpriseId === e.id }"
            @click="selectEnterprise(e)"
          >
            <span class="enterprise-icon">{{ selectedEnterpriseId === e.id ? '✅' : '○' }}</span>
            <span class="enterprise-name">{{ e.name }}</span>
          </div>
        </div>
        <div class="enterprise-total">总计: {{ enterprises.length }}家</div>
      </div>

      <!-- 右侧：卡片参数列表 -->
      <div class="right-panel">
        <div class="right-panel-header">
          <div class="right-panel-title">卡片参数列表</div>
          <div class="right-panel-actions">
            <span class="current-enterprise" v-if="selectedEnterprise">
              当前企业：{{ selectedEnterprise.name }}
            </span>
            <a-button type="primary" @click="showAddModal">新增卡片</a-button>
          </div>
        </div>

        <!-- 无企业数据提示 -->
        <div v-if="enterprises.length === 0" class="empty-state">
          暂无企业数据，请先创建企业数据
        </div>

        <!-- 卡片表格 -->
        <div v-else>
          <a-table
            :dataSource="filteredCards"
            :columns="columns"
            rowKey="id"
            :pagination="{ pageSize: 10 }"
            :locale="{ emptyText: '当前企业暂无卡片数据' }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'cardTypes'">
                <span class="monitor-tags">
                  <a-tag v-for="type in record.cardTypes" :key="type" color="blue">
                    {{ cardTypeNames[type] || type }}
                  </a-tag>
                </span>
              </template>
              <template v-if="column.key === 'published'">
                <a-tag :color="record.published ? 'green' : 'default'">
                  {{ record.published ? '已发布' : '草稿' }}
                </a-tag>
              </template>
              <template v-if="column.key === 'monitorItems'">
                <span class="monitor-tags">
                  <a-tag v-for="(value, key) in record.config" :key="key" color="green">
                    {{ getMonitorLabel(String(key)) }}: {{ value }}
                  </a-tag>
                </span>
              </template>
              <template v-if="column.key === 'action'">
                <a-button type="link" @click="editCard(record)">编辑</a-button>
                <a-popconfirm title="确定删除?" @confirm="deleteCard(record.id)">
                  <a-button type="link" danger>删除</a-button>
                </a-popconfirm>
              </template>
            </template>
          </a-table>
        </div>
      </div>
    </div>

    <!-- 新增/编辑卡片弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑卡片' : '新增卡片'"
      @ok="handleSave"
      @cancel="handleCancel"
      width="1500px"
    >
      <a-form :model="form" layout="vertical">
        <a-form-item label="所属企业" required>
          <a-select v-model:value="form.enterpriseId" disabled>
            <a-select-option :value="selectedEnterpriseId">{{ selectedEnterprise?.name }}</a-select-option>
          </a-select>
          <div class="form-tip">所属企业固定为当前选中企业，不可修改</div>
        </a-form-item>

        <!-- 卡片类型：多选 -->
        <a-form-item label="卡片类型" required>
          <a-checkbox-group v-model:value="selectedCardTypes" @change="onCardTypesChange">
            <div class="card-type-selector">
              <div
                v-for="(name, key) in cardTypeNames"
                :key="key"
                class="card-type-card"
                :class="{ selected: selectedCardTypes.includes(key) }"
                @click="toggleCardType(key)"
              >
                <div class="card-type-card-check">
                  <span v-if="selectedCardTypes.includes(key)">✓</span>
                </div>
                <div class="card-type-card-icon">
                  {{ getCardTypeIcon(key) }}
                </div>
                <div class="card-type-card-name">{{ name }}</div>
              </div>
            </div>
          </a-checkbox-group>
          <div class="form-tip">可选择一个或多个卡片类型</div>
        </a-form-item>

        <a-form-item label="卡片标题" required>
          <a-input v-model:value="form.title" placeholder="如：1号消防泵房监测" />
        </a-form-item>
        <a-form-item label="发布状态">
          <a-switch v-model:checked="form.published" checked-children="已发布" un-checked-children="草稿" />
        </a-form-item>

        <!-- 二级卡片配置：按卡片类型分组以卡片形式展示监测数据项 -->
        <template v-if="selectedCardTypes.length > 0">
          <a-divider>监测数据项配置</a-divider>

          <div v-for="type in selectedCardTypes" :key="type" class="monitor-group">
            <div class="monitor-group-header">
              <span class="monitor-group-icon">{{ getCardTypeIcon(type) }}</span>
              <span class="monitor-group-title">{{ cardTypeNames[type] || type }}</span>
              <span class="monitor-group-count">已选 {{ (selectedMonitorKeysByType[type] || []).length }} 项</span>
            </div>

            <!-- 批量操作 -->
            <div class="monitor-card-batch-actions">
              <a-button size="small" type="link" @click.stop="selectAllMonitorItems(type)">
                <template #icon><span class="batch-icon">✓</span></template>
                全选
              </a-button>
              <a-button size="small" type="link" @click.stop="deselectAllMonitorItems(type)">
                <template #icon><span class="batch-icon">✕</span></template>
                取消全选
              </a-button>
            </div>

            <!-- 监测数据项卡片网格 -->
            <div class="monitor-card-grid">
              <div
                v-for="option in getMonitorOptionsForType(type)"
                :key="option.key"
                class="monitor-card"
                :class="{
                  selected: (selectedMonitorKeysByType[type] || []).includes(option.key),
                  unselected: !(selectedMonitorKeysByType[type] || []).includes(option.key)
                }"
                @click="toggleMonitorItem(type, option.key)"
                :title="option.label + ': ' + option.defaultValue"
              >
                <div class="monitor-card-ripple"></div>
                <div class="monitor-card-top">
                  <div class="monitor-card-check">
                    <span v-if="(selectedMonitorKeysByType[type] || []).includes(option.key)">
                      <svg viewBox="0 0 12 12" width="10" height="10">
                        <path d="M2.5 6.5L5 9L9.5 3.5" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </span>
                  </div>
                  <div class="monitor-card-icon" :class="{ 'is-selected': (selectedMonitorKeysByType[type] || []).includes(option.key) }">
                    {{ getMonitorItemIcon(option.key) }}
                  </div>
                  <div class="monitor-card-label">{{ option.label }}</div>
                </div>
                <div class="monitor-card-value-input">
                  <a-input
                    v-model:value="monitorDefaultValuesByType[type][option.key]"
                    :placeholder="'默认: ' + option.defaultValue"
                    size="small"
                    @click.stop
                    @change="() => onDefaultValueChange(type, option.key)"
                  />
                </div>
                <div class="monitor-card-footer">
                  <span class="monitor-card-status" :class="{ active: (selectedMonitorKeysByType[type] || []).includes(option.key) }">
                    {{ (selectedMonitorKeysByType[type] || []).includes(option.key) ? '已启用' : '未启用' }}
                  </span>
                  <span class="monitor-card-default-hint">{{ option.defaultValue }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getCardConfigs, saveCardConfigs, cardTypeNames, monitorOptions } from '@/mock/cardConfigs'
import { enterprises } from '@/mock/users'
import type { CardConfig } from '@/mock/cardConfigs'

const columns = [
  { title: '卡片类型', key: 'cardTypes' },
  { title: '卡片标题', dataIndex: 'title', key: 'title' },
  { title: '监测数据', dataIndex: 'config', key: 'monitorItems' },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  { title: '发布状态', dataIndex: 'published', key: 'published' },
  { title: '操作', key: 'action' },
]

const allCards = ref<CardConfig[]>([])
const selectedEnterpriseId = ref<string>('')
const selectedEnterprise = computed(() => enterprises.find(e => e.id === selectedEnterpriseId.value))

const filteredCards = computed(() => {
  if (!selectedEnterpriseId.value) return []
  return allCards.value.filter(c => c.enterpriseId === selectedEnterpriseId.value)
})

const modalVisible = ref(false)
const isEdit = ref(false)
const editingId = ref('')

const form = ref({
  enterpriseId: '',
  enterpriseName: '',
  title: '',
  published: true,
})

// 多选的卡片类型
const selectedCardTypes = ref<string[]>([])
// 每个卡片类型下勾选的监测项 key 数组
const selectedMonitorKeysByType = ref<Record<string, string[]>>({})
// 每个卡片类型下每个监测项的默认值
const monitorDefaultValuesByType = ref<Record<string, Record<string, string>>>({})

const cardTypeIcons: Record<string, string> = {
  pump: '💧',
  waterTank: '🫧',
  electricity: '⚡',
  controller: '🎛️',
  guard: '👤',
}

function getCardTypeIcon(type: string): string {
  return cardTypeIcons[type] || '📋'
}

onMounted(() => {
  loadData()
  if (enterprises.length > 0) {
    selectedEnterpriseId.value = enterprises[0].id
  }
})

function loadData() {
  allCards.value = getCardConfigs()
}

function selectEnterprise(e: { id: string; name: string }) {
  if (modalVisible.value) {
    modalVisible.value = false
  }
  selectedEnterpriseId.value = e.id
}

function getMonitorOptionsForType(type: string) {
  return monitorOptions[type] || []
}

function getOptionLabel(type: string, key: string): string {
  const options = getMonitorOptionsForType(type)
  const opt = options.find(o => o.key === key)
  return opt?.label || key
}

function getOptionDefault(type: string, key: string): string {
  const options = getMonitorOptionsForType(type)
  const opt = options.find(o => o.key === key)
  return opt?.defaultValue || ''
}

// 根据所有类型下所有监测项的 key，获取对应的 label（用于列表展示）
function getMonitorLabel(key: string): string {
  for (const type of Object.keys(monitorOptions)) {
    const options = monitorOptions[type]
    const opt = options.find(o => o.key === key)
    if (opt) return opt.label
  }
  return key
}

function toggleCardType(type: string) {
  const idx = selectedCardTypes.value.indexOf(type)
  if (idx === -1) {
    selectedCardTypes.value.push(type)
  } else {
    selectedCardTypes.value.splice(idx, 1)
  }
  onCardTypesChange(selectedCardTypes.value)
}

function onCardTypesChange(types: string[]) {
  // 为新增的类型初始化数据
  for (const type of types) {
    if (!selectedMonitorKeysByType.value[type]) {
      selectedMonitorKeysByType.value[type] = []
    }
    if (!monitorDefaultValuesByType.value[type]) {
      monitorDefaultValuesByType.value[type] = {}
    }
  }
  // 移除已取消的类型的数据
  for (const type of Object.keys(selectedMonitorKeysByType.value)) {
    if (!types.includes(type)) {
      delete selectedMonitorKeysByType.value[type]
      delete monitorDefaultValuesByType.value[type]
    }
  }
}

function toggleMonitorItem(type: string, key: string) {
  const keys = selectedMonitorKeysByType.value[type] || []
  const idx = keys.indexOf(key)
  if (idx === -1) {
    keys.push(key)
    // 设置默认值
    const opt = getMonitorOptionsForType(type).find(o => o.key === key)
    if (opt && monitorDefaultValuesByType.value[type][key] === undefined) {
      monitorDefaultValuesByType.value[type][key] = opt.defaultValue
    }
  } else {
    keys.splice(idx, 1)
    delete monitorDefaultValuesByType.value[type][key]
  }
}

function onDefaultValueChange(type: string, key: string) {
  // 确保该监测项已被选中
  const keys = selectedMonitorKeysByType.value[type] || []
  if (!keys.includes(key)) {
    keys.push(key)
  }
}

function selectAllMonitorItems(type: string) {
  const options = getMonitorOptionsForType(type)
  const keys = selectedMonitorKeysByType.value[type] || []
  for (const opt of options) {
    if (!keys.includes(opt.key)) {
      keys.push(opt.key)
    }
    // 设置默认值
    if (monitorDefaultValuesByType.value[type][opt.key] === undefined) {
      monitorDefaultValuesByType.value[type][opt.key] = opt.defaultValue
    }
  }
}

function deselectAllMonitorItems(type: string) {
  selectedMonitorKeysByType.value[type] = []
  monitorDefaultValuesByType.value[type] = {}
}

const monitorItemIcons: Record<string, string> = {
  pressure: '📊',
  waterLevel: '📏',
  flow: '🌊',
  temperature: '🌡️',
  voltage: '⚡',
  power: '💡',
  current: '🔌',
  load: '⚙️',
  status: '🔵',
  mode: '🎯',
  staff: '👥',
  patrol: '📋',
  clock: '⏰',
}

function getMonitorItemIcon(key: string): string {
  return monitorItemIcons[key] || '📈'
}

function showAddModal() {
  if (!selectedEnterpriseId.value) {
    message.warning('请先在左侧选择一个企业')
    return
  }
  isEdit.value = false
  editingId.value = ''
  form.value = {
    enterpriseId: selectedEnterpriseId.value,
    enterpriseName: selectedEnterprise.value?.name || '',
    title: '',
    published: true,
  }
  selectedCardTypes.value = []
  selectedMonitorKeysByType.value = {}
  monitorDefaultValuesByType.value = {}
  modalVisible.value = true
}

function editCard(record: CardConfig) {
  isEdit.value = true
  editingId.value = record.id
  form.value = {
    enterpriseId: selectedEnterpriseId.value,
    enterpriseName: selectedEnterprise.value?.name || '',
    title: record.title,
    published: record.published,
  }
  selectedCardTypes.value = [...record.cardTypes]

  // 还原按类型分组的监测项
  selectedMonitorKeysByType.value = {}
  monitorDefaultValuesByType.value = {}
  for (const type of record.cardTypes) {
    selectedMonitorKeysByType.value[type] = []
    monitorDefaultValuesByType.value[type] = {}
  }
  // 根据 config 中的 key 分配到对应类型
  for (const [key, value] of Object.entries(record.config)) {
    for (const type of record.cardTypes) {
      const options = getMonitorOptionsForType(type)
      if (options.find(o => o.key === key)) {
        selectedMonitorKeysByType.value[type]?.push(key)
        monitorDefaultValuesByType.value[type][key] = String(value)
        break
      }
    }
  }

  modalVisible.value = true
}

function handleSave() {
  if (!form.value.title) {
    message.warning('请输入卡片标题')
    return
  }
  if (selectedCardTypes.value.length === 0) {
    message.warning('请至少选择一个卡片类型')
    return
  }

  // 检查是否所有类型都勾选了至少一个监测项
  for (const type of selectedCardTypes.value) {
    const keys = selectedMonitorKeysByType.value[type] || []
    if (keys.length === 0) {
      message.warning(`请为"${cardTypeNames[type] || type}"选择至少一个监测数据项`)
      return
    }
  }

  // 构建合并的 config: 收集所有勾选的监测项
  const config: Record<string, string> = {}
  for (const type of selectedCardTypes.value) {
    for (const key of selectedMonitorKeysByType.value[type] || []) {
      config[key] = monitorDefaultValuesByType.value[type][key] || getOptionDefault(type, key)
    }
  }

  // 构建 cardTypeName 显示名称
  const typeNames = selectedCardTypes.value.map(t => cardTypeNames[t] || t)
  const cardTypeName = typeNames.join(', ')

  const all = getCardConfigs()
  if (isEdit.value) {
    const idx = all.findIndex(c => c.id === editingId.value)
    if (idx !== -1) {
      all[idx] = {
        ...all[idx],
        enterpriseId: form.value.enterpriseId,
        enterpriseName: form.value.enterpriseName,
        cardTypes: [...selectedCardTypes.value],
        cardTypeName: cardTypeName,
        title: form.value.title,
        config: config,
        published: form.value.published,
      }
    }
    message.success('更新成功')
  } else {
    const newCard: CardConfig = {
      id: 'cc' + Date.now(),
      enterpriseId: form.value.enterpriseId,
      enterpriseName: form.value.enterpriseName,
      cardTypes: [...selectedCardTypes.value],
      cardTypeName: cardTypeName,
      title: form.value.title,
      config: config,
      published: form.value.published,
      createTime: new Date().toLocaleString(),
    }
    all.push(newCard)
    message.success('新增成功')
  }
  saveCardConfigs(all)
  allCards.value = getCardConfigs()
  modalVisible.value = false
}

function handleCancel() {
  modalVisible.value = false
}

function deleteCard(id: string) {
  const all = getCardConfigs().filter(c => c.id !== id)
  saveCardConfigs(all)
  allCards.value = getCardConfigs()
  message.success('删除成功')
}
</script>

<style scoped>
.card-config-container {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.split-layout {
  display: flex;
  gap: 16px;
  min-height: 500px;
}

/* 左侧面板 */
.left-panel {
  width: 260px;
  min-width: 260px;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.enterprise-list {
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
}

.enterprise-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 4px;
}

.enterprise-item:hover {
  background: #e6f7ff;
}

.enterprise-item.active {
  background: #bae7ff;
  border: 1px solid #1890ff;
}

.enterprise-icon {
  font-size: 14px;
  margin-right: 8px;
  min-width: 16px;
  text-align: center;
}

.enterprise-name {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.85);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.enterprise-total {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  text-align: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  margin-top: 8px;
}

/* 右侧面板 */
.right-panel {
  flex: 1;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
}

.right-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.right-panel-title {
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.right-panel-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.current-enterprise {
  font-size: 13px;
  color: #1890ff;
  background: #e6f7ff;
  padding: 4px 10px;
  border-radius: 4px;
}

.empty-state {
  text-align: center;
  padding: 80px 0;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.45);
}

.form-tip {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  margin-top: 4px;
}

/* ===== 卡片类型选择器（卡片形式） ===== */
.card-type-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 8px 0;
}

.card-type-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 120px;
  height: 100px;
  border: 2px solid #e8e8e8;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
  transition: all 0.25s ease;
  position: relative;
  user-select: none;
}

.card-type-card:hover {
  border-color: #91d5ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.15);
  transform: translateY(-2px);
}

.card-type-card.selected {
  border-color: #1890ff;
  background: linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%);
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.25);
}

.card-type-card-check {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: #fff;
  background: #fff;
  transition: all 0.2s;
}

.card-type-card.selected .card-type-card-check {
  border-color: #1890ff;
  background: #1890ff;
}

.card-type-card-icon {
  font-size: 28px;
  line-height: 1;
}

.card-type-card-name {
  font-size: 13px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
  text-align: center;
}

/* ===== 监测数据项分组区域 ===== */
.monitor-group {
  margin-bottom: 20px;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  overflow: hidden;
}

.monitor-group-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.monitor-group-icon {
  font-size: 22px;
}

.monitor-group-title {
  font-size: 15px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.monitor-group-count {
  margin-left: auto;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  background: #e6f7ff;
  padding: 2px 10px;
  border-radius: 10px;
}

/* ===== 批量操作按钮 ===== */
.monitor-card-batch-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 16px;
  background: #fbfbfb;
  border-bottom: 1px dashed #f0f0f0;
}

.monitor-card-batch-actions :deep(.ant-btn) {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.55);
  transition: all 0.2s;
}

.monitor-card-batch-actions :deep(.ant-btn:hover) {
  color: #1890ff;
}

.batch-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 3px;
  font-size: 10px;
  line-height: 1;
}

/* ===== 监测数据项卡片网格 ===== */
.monitor-card-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  padding: 16px;
}

/* 卡片容器 - 3D 卡片效果 */
.monitor-card {
  width: 210px;
  border: 2px solid #e8e8e8;
  border-radius: 14px;
  background: #fff;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  user-select: none;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* 未选中时的灰阶效果 */
.monitor-card.unselected {
  opacity: 0.65;
  filter: grayscale(0.5);
}

/* 点击波纹 */
.monitor-card-ripple {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at var(--ripple-x, 50%) var(--ripple-y, 50%), rgba(82, 196, 26, 0.08) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s;
}

.monitor-card:active .monitor-card-ripple {
  opacity: 1;
}

/* 悬停效果 - 3D 抬升 */
.monitor-card:hover {
  border-color: #91d5ff;
  box-shadow: 0 6px 20px rgba(24, 144, 255, 0.12), 0 2px 6px rgba(0, 0, 0, 0.04);
  transform: translateY(-4px) scale(1.02);
}

.monitor-card:hover.unselected {
  border-color: #b8b8b8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  filter: grayscale(0.3);
  opacity: 0.85;
}

/* 选中状态 - 发光边框 + 渐变背景 */
.monitor-card.selected {
  border-color: #52c41a;
  background: linear-gradient(145deg, #f6ffed 0%, #e6f7d4 50%, #d9f7be 100%);
  box-shadow: 0 6px 20px rgba(82, 196, 26, 0.2), 0 0 0 1px rgba(82, 196, 26, 0.1) inset;
  transform: translateY(-2px);
  opacity: 1;
  filter: none;
}

.monitor-card.selected:hover {
  box-shadow: 0 8px 24px rgba(82, 196, 26, 0.28), 0 0 0 1px rgba(82, 196, 26, 0.15) inset;
  transform: translateY(-4px) scale(1.02);
}

/* 卡片顶部区域 */
.monitor-card-top {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 14px 6px;
}

/* 圆形勾选框 - 带 SVG 动画 */
.monitor-card-check {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: bold;
  color: #fff;
  background: #fff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;
  position: relative;
}

.monitor-card.selected .monitor-card-check {
  border-color: #52c41a;
  background: #52c41a;
  box-shadow: 0 0 0 3px rgba(82, 196, 26, 0.15);
  transform: scale(1.1);
}

.monitor-card-check svg {
  opacity: 0;
  transform: scale(0.5) rotate(-45deg);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.monitor-card.selected .monitor-card-check svg {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}

/* 监测项图标 */
.monitor-card-icon {
  font-size: 22px;
  line-height: 1;
  transition: all 0.3s;
  flex-shrink: 0;
}

.monitor-card-icon.is-selected {
  animation: iconBounce 0.4s ease;
}

@keyframes iconBounce {
  0% { transform: scale(1); }
  50% { transform: scale(1.3) rotate(5deg); }
  100% { transform: scale(1); }
}

/* 监测项名称 */
.monitor-card-label {
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  transition: color 0.2s;
}

.monitor-card.selected .monitor-card-label {
  color: #389e0d;
}

/* 默认值输入框 */
.monitor-card-value-input {
  padding: 4px 14px 2px;
}

.monitor-card-value-input :deep(.ant-input) {
  border-radius: 8px;
  border: 1.5px solid #e8e8e8;
  font-size: 12px;
  padding: 4px 10px;
  transition: all 0.25s;
  background: #fafafa;
}

.monitor-card-value-input :deep(.ant-input:hover) {
  border-color: #73d13d;
  background: #fff;
}

.monitor-card-value-input :deep(.ant-input:focus) {
  border-color: #52c41a;
  box-shadow: 0 0 0 3px rgba(82, 196, 26, 0.12);
  background: #fff;
}

.monitor-card.selected .monitor-card-value-input :deep(.ant-input) {
  background: #fff;
  border-color: #b7eb8f;
}

/* 卡片底部状态条 */
.monitor-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px 12px;
}

.monitor-card-status {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.3);
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.monitor-card-status::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d9d9d9;
  transition: all 0.3s;
}

.monitor-card-status.active {
  color: #52c41a;
  font-weight: 500;
}

.monitor-card-status.active::before {
  background: #52c41a;
  box-shadow: 0 0 4px rgba(82, 196, 26, 0.4);
  animation: pulse-dot 1.5s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%, 100% { box-shadow: 0 0 4px rgba(82, 196, 26, 0.4); }
  50% { box-shadow: 0 0 8px rgba(82, 196, 26, 0.7); }
}

.monitor-card-default-hint {
  font-size: 10px;
  color: rgba(0, 0, 0, 0.25);
  background: #f5f5f5;
  padding: 1px 8px;
  border-radius: 8px;
  transition: all 0.2s;
}

.monitor-card.selected .monitor-card-default-hint {
  color: rgba(82, 196, 26, 0.6);
  background: rgba(82, 196, 26, 0.08);
}

/* 表格中的标签 */
.monitor-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
</style>