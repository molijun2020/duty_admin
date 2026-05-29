<template>
  <a-card title="排班管理" :bodyStyle="{ padding: '16px' }">
    <template #extra>
      <a-button type="primary" @click="handleAddByCalendar">新增排班</a-button>
    </template>

    <!-- 月份切换 -->
    <a-row :gutter="16" style="margin-bottom:16px">
      <a-col :span="24">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <a-button @click="prevMonth">< 上一月</a-button>
            <span style="margin:0 20px;font-size:18px;font-weight:bold">
              {{ currentYear }}年{{ currentMonth + 1 }}月
            </span>
            <a-button @click="nextMonth">下一月 ></a-button>
            <a-button style="margin-left:12px" @click="today">今天</a-button>
          </div>
        </div>
      </a-col>
    </a-row>

    <a-row :gutter="16">
      <!-- 左侧：班组列表 + 班次统计 + 快捷排班 -->
      <a-col :span="5">
        <a-card title="班组列表" size="small" :bodyStyle="{ padding: '8px' }">
          <div style="font-size:12px;color:#1890ff;margin-bottom:8px;text-align:center;background:#e6f7ff;padding:4px 8px;border-radius:4px">
            点击班组名筛选 · 点击班次数快捷排班
          </div>
          <div
            v-for="team in teams"
            :key="team.id"
            :class="['team-card', { active: selectedTeamIds.has(team.id) }]"
          >
            <div style="font-weight:bold;cursor:pointer" @click="toggleTeam(team.id)">{{ team.name }}</div>
            <div style="font-size:12px;color:#666;margin-top:4px">
              队长: {{ team.leader }} | 成员: {{ (team.members || []).length }}人
            </div>

            <!-- 班次统计（点击标签进入快捷排班） -->
            <div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap">
              <a-tag
                v-for="shift in shifts"
                :key="shift.id"
                :color="selectedShiftTeamId === team.id && selectedShiftId === shift.id ? shift.color === 'blue' ? 'blue' : shift.color === 'orange' ? 'orange' : 'purple' : 'default'"
                style="cursor:pointer;margin:0;font-size:11px"
                @click="selectShift(team.id, shift)"
              >
                {{ shift.name }} {{ getShiftCount(team.id, shift.id) }}天
              </a-tag>
            </div>
          </div>
          <div v-if="teams.length === 0" style="text-align:center;color:#999;padding:16px">
            暂无班组数据
          </div>
        </a-card>
      </a-col>

      <!-- 右侧：日历视图 -->
      <a-col :span="19">
        <div class="calendar-grid">
          <div class="calendar-header">
            <div v-for="day in weekDays" :key="day" class="calendar-header-cell">{{ day }}</div>
          </div>
          <div class="calendar-body">
            <div
              v-for="(cell, idx) in calendarCells"
              :key="idx"
              :class="['calendar-cell', {
                'not-current-month': !cell.isCurrentMonth,
                'is-today': cell.isToday,
                'has-event': cell.events.length > 0,
                'quick-add-mode': selectedShiftTeamId !== ''
              }]"
              @click="handleCellClick(cell)"
            >
              <div class="cell-date">{{ cell.day }}</div>
              <div class="cell-events">
                <div
                  v-for="(evt, eidx) in cell.events"
                  :key="eidx"
                  :class="['event-item', evt.shiftType]"
                  :style="{ borderColor: shiftColorMap[evt.shiftId] || '#91d5ff', background: (shiftColorMap[evt.shiftId] || '#91d5ff') + '20' }"
                  @click.stop="handleEventClick(evt)"
                >
                  <span class="event-team">{{ evt.teamName }}</span>
                  <span class="event-shift">{{ evt.shiftName }}</span>
                  <span class="event-time" v-if="evt.startTime">{{ evt.startTime }}-{{ evt.endTime }}</span>
                  <div class="event-members">
                    <span v-for="(member, midx) in (evt.members || []).slice(0, 2)" :key="midx" class="event-member-tag">{{ member }}</span>
                    <span v-if="(evt.members || []).length > 2" class="event-member-more">+{{ (evt.members || []).length - 2 }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </a-col>
    </a-row>

    <!-- 新增/编辑排班弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑排班' : '新增排班'"
      @ok="handleSave"
      @cancel="handleCancel"
      okText="保存"
      cancelText="取消"
      width="600px"
    >
      <a-form :model="form" layout="vertical">
        <a-form-item label="班组" required>
          <a-select v-model:value="form.teamId" @change="onTeamChange">
            <a-select-option v-for="t in teams" :key="t.id" :value="t.id">{{ t.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="日期" required>
          <a-date-picker v-model:value="form.date" value-format="YYYY-MM-DD" style="width:100%" />
        </a-form-item>
        <a-form-item label="班次" required>
          <a-radio-group v-model:value="form.shiftId" @change="onShiftChange">
            <a-radio
              v-for="shift in shifts"
              :key="shift.id"
              :value="shift.id"
            >
              <span :style="{ display:'inline-block', width:'10px', height:'10px', borderRadius:'50%', background: shiftColorMap[shift.id] || '#ccc', marginRight:'4px' }"></span>
              {{ shift.name }}（{{ shift.startTime }}-{{ shift.endTime }}）
            </a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="值班人员">
          <a-select mode="multiple" v-model:value="form.members" :options="memberOptions" placeholder="选择值班人员（默认全选班组人员）" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 查看排班详情弹窗 -->
    <a-modal
      v-model:open="detailVisible"
      title="排班详情"
      @cancel="detailVisible = false"
      :footer="null"
    >
      <a-descriptions v-if="detailData" column="1" size="small">
        <a-descriptions-item label="班组">{{ detailData.teamName }}</a-descriptions-item>
        <a-descriptions-item label="日期">{{ detailData.date }}</a-descriptions-item>
        <a-descriptions-item label="班次">{{ detailData.shiftName }}</a-descriptions-item>
        <a-descriptions-item label="班次时间">{{ (detailData.startTime || '') + ' - ' + (detailData.endTime || '') }}</a-descriptions-item>
        <a-descriptions-item label="值班人员">{{ (detailData.members || []).join('、') || '未指定' }}</a-descriptions-item>
      </a-descriptions>
      <div style="text-align:right;margin-top:16px">
        <a-button @click="detailVisible = false" style="margin-right:8px">关闭</a-button>
        <a-button type="primary" @click="handleEditFromDetail" style="margin-right:8px">编辑</a-button>
        <a-popconfirm title="确定删除此排班?（关联的值班记录也将删除）" @confirm="handleDeleteFromDetail">
          <a-button type="primary" danger>删除</a-button>
        </a-popconfirm>
      </div>
    </a-modal>

    <a-divider style="margin:8px 0" />
    <div style="display:flex;gap:16px;font-size:13px;color:#666;flex-wrap:wrap">
      <span>图例:</span>
      <span v-for="shift in shifts" :key="shift.id">
        <span :style="{ display:'inline-block', width:'12px', height:'12px', background: (shiftColorMap[shift.id] || '#1890ff') + '20', border: '1px solid ' + (shiftColorMap[shift.id] || '#1890ff'), borderRadius:'3px', verticalAlign:'middle', marginRight:'4px' }"></span>
        {{ shift.name }}
      </span>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { getSchedules, saveSchedules } from '@/mock/schedules'
import { getTeams } from '@/mock/teams'
import { getShifts } from '@/mock/shifts'
import { autoCreateDutyRecord, autoRemoveDutyRecord } from '@/mock/dutyRecords'
import type { Schedule } from '@/mock/schedules'
import type { Team } from '@/mock/teams'
import type { Shift } from '@/mock/shifts'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

const teams = ref<Team[]>([])
const shifts = ref<Shift[]>([])
const allSchedules = ref<Schedule[]>([])
const selectedTeamIds = ref<Set<string>>(new Set())

const currentYear = ref(dayjs().year())
const currentMonth = ref(dayjs().month())

/** 班次颜色映射 */
const shiftColorMap = computed(() => {
  const map: Record<string, string> = {}
  shifts.value.forEach(s => {
    map[s.id] = s.color === 'blue' ? '#1890ff' : s.color === 'orange' ? '#fa8c16' : s.color === 'purple' ? '#722ed1' : '#1890ff'
  })
  return map
})

/** 快速排班：当前选中的班组ID + 班次ID */
const selectedShiftTeamId = ref('')
const selectedShiftId = ref('')

const modalVisible = ref(false)
const isEdit = ref(false)
const editingId = ref('')
const form = ref<Partial<Schedule>>({
  teamId: '', teamName: '', date: '', shiftType: 'day', shiftId: '', shiftName: '', startTime: '', endTime: '', members: []
})

const detailVisible = ref(false)
const detailData = ref<Schedule | null>(null)

const memberOptions = computed(() => {
  const team = teams.value.find(t => t.id === form.value.teamId)
  if (!team || !team.members || team.members.length === 0) return []
  return team.members.map(m => ({ label: m, value: m }))
})

const calendarCells = computed(() => {
  const firstDay = dayjs(new Date(currentYear.value, currentMonth.value, 1))
  const lastDay = firstDay.endOf('month')
  const startDow = firstDay.day()
  const totalDays = lastDay.date()

  const cells: any[] = []
  let dayCounter = 1
  let nextMonthCounter = 1

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      if (cells.length > 41) break
      if (row === 0 && col < startDow) {
        const d = totalDays - startDow + col + 1
        cells.push({ day: d, isCurrentMonth: false, isToday: false, events: [], dateStr: '' })
      } else if (dayCounter <= totalDays) {
        const dateStr = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(dayCounter).padStart(2, '0')}`
        const isToday = dayjs().format('YYYY-MM-DD') === dateStr
        const events = getEventsForDate(dateStr)
        cells.push({ day: dayCounter, isCurrentMonth: true, isToday, events, dateStr })
        dayCounter++
      } else {
        cells.push({ day: nextMonthCounter, isCurrentMonth: false, isToday: false, events: [], dateStr: '' })
        nextMonthCounter++
      }
    }
  }
  return cells
})

function getEventsForDate(dateStr: string) {
  let events = allSchedules.value.filter(s => s.date === dateStr)
  if (selectedTeamIds.value.size > 0) {
    events = events.filter(s => selectedTeamIds.value.has(s.teamId))
  }
  return events
}

function getShiftCount(teamId: string, shiftId: string) {
  const monthStr = getMonthStr()
  return allSchedules.value.filter(
    s => s.teamId === teamId && s.date.startsWith(monthStr) && s.shiftId === shiftId
  ).length
}

function getMonthStr() {
  return `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}`
}

function toggleTeam(id: string) {
  if (selectedTeamIds.value.has(id)) {
    selectedTeamIds.value.delete(id)
  } else {
    selectedTeamIds.value.add(id)
  }
  selectedTeamIds.value = new Set(selectedTeamIds.value)
}

/** 选择班组+班次（快速排班模式） */
function selectShift(teamId: string, shift: Shift) {
  if (selectedShiftTeamId.value === teamId && selectedShiftId.value === shift.id) {
    // 取消选择
    selectedShiftTeamId.value = ''
    selectedShiftId.value = ''
  } else {
    selectedShiftTeamId.value = teamId
    selectedShiftId.value = shift.id
    // 同时确保该班组在筛选列表中可见
    selectedTeamIds.value.add(teamId)
    selectedTeamIds.value = new Set(selectedTeamIds.value)
  }
}

function prevMonth() {
  if (currentMonth.value === 0) { currentMonth.value = 11; currentYear.value-- }
  else { currentMonth.value-- }
}

function nextMonth() {
  if (currentMonth.value === 11) { currentMonth.value = 0; currentYear.value++ }
  else { currentMonth.value++ }
}

function today() {
  currentYear.value = dayjs().year()
  currentMonth.value = dayjs().month()
}

function handleCellClick(cell: any) {
  if (!cell.isCurrentMonth) return

  // 快速排班模式：有选中的班组+班次，点击日期直接创建
  if (selectedShiftTeamId.value && selectedShiftId.value) {
    const team = teams.value.find(t => t.id === selectedShiftTeamId.value)
    const shift = shifts.value.find(s => s.id === selectedShiftId.value)
    if (!team || !shift) return

    // 检查该日期+班组+班次是否已存在
    const exist = allSchedules.value.find(
      s => s.date === cell.dateStr && s.teamId === selectedShiftTeamId.value && s.shiftId === selectedShiftId.value
    )
    if (exist) {
      message.warning('该班组在此日期已有相同班次的排班')
      return
    }

    const members = team.members && team.members.length > 0 ? [...team.members] : [team.leader]
    const newSchedule: Schedule = {
      id: 's' + Date.now(),
      teamId: selectedShiftTeamId.value,
      teamName: team.name,
      date: cell.dateStr,
      shiftType: (shift.color === 'orange' ? 'mid' : (shift.color === 'purple' ? 'night' : 'day')) as 'day' | 'mid' | 'night',
      shiftId: shift.id,
      shiftName: shift.name,
      startTime: shift.startTime,
      endTime: shift.endTime,
      members,
      enterpriseId: userStore.currentUser?.enterpriseId || '',
    }
    const all = getSchedules()
    all.push(newSchedule)
    saveSchedules(all)
    // 自动生成值班记录
    autoCreateDutyRecord(newSchedule)
    loadData()
    message.success(`已为「${team.name}」添加${shift.name}排班，值班人员: ${members.join('、')}`)
    return
  }

  // 非快速排班模式：弹窗新增
  showAddModal()
  form.value.date = cell.dateStr
}

function handleEventClick(evt: Schedule) {
  detailData.value = evt
  detailVisible.value = true
}

function handleEditFromDetail() {
  detailVisible.value = false
  if (detailData.value) editSchedule(detailData.value)
}

function handleDeleteFromDetail() {
  if (detailData.value) {
    deleteSchedule(detailData.value.id)
    detailVisible.value = false
  }
}

onMounted(() => loadData())

function loadData() {
  const enterpriseId = userStore.currentUser?.enterpriseId
  teams.value = getTeams().filter(t => t.enterpriseId === enterpriseId)
  shifts.value = getShifts()
  allSchedules.value = getSchedules().filter(s => teams.value.some(t => t.id === s.teamId))
  selectedTeamIds.value = new Set(teams.value.map(t => t.id))
}

function onTeamChange(val: string) {
  const team = teams.value.find(t => t.id === val)
  form.value.teamName = team?.name || ''
  // 自动选中该班组所有成员
  if (team && team.members && team.members.length > 0) {
    form.value.members = [...team.members]
  } else {
    form.value.members = []
  }
}

function onShiftChange(val: string) {
  const shift = shifts.value.find(s => s.id === val)
  if (shift) {
    form.value.shiftName = shift.name
    form.value.startTime = shift.startTime
    form.value.endTime = shift.endTime
    form.value.shiftType = (shift.color === 'orange' ? 'mid' : (shift.color === 'purple' ? 'night' : 'day')) as 'day' | 'mid' | 'night'
  }
}

function showAddModal() {
  isEdit.value = false
  editingId.value = ''
  form.value = {
    teamId: '', teamName: '', date: '', shiftType: 'day',
    shiftId: '', shiftName: '', startTime: '', endTime: '', members: []
  }
  modalVisible.value = true
}

function handleAddByCalendar() {
  isEdit.value = false
  editingId.value = ''
  const td = dayjs().format('YYYY-MM-DD')
  form.value = {
    teamId: '', teamName: '', date: td, shiftType: 'day',
    shiftId: '', shiftName: '', startTime: '', endTime: '', members: []
  }
  modalVisible.value = true
}

function editSchedule(record: Schedule) {
  isEdit.value = true
  editingId.value = record.id
  form.value = { ...record, members: [...(record.members || [])] }
  modalVisible.value = true
}

function handleSave() {
  if (!form.value.teamId) { message.warning('请选择班组'); return }
  if (!form.value.date) { message.warning('请选择日期'); return }
  if (!form.value.shiftId) { message.warning('请选择班次'); return }

  // 获取当前选择的班次信息
  const shift = shifts.value.find(s => s.id === form.value.shiftId)
  if (!shift) { message.warning('班次数据异常'); return }

  const all = getSchedules()
  if (isEdit.value) {
    const idx = all.findIndex(s => s.id === editingId.value)
    if (idx !== -1) {
      const updated = {
        ...all[idx],
        ...form.value,
        shiftName: shift.name,
        startTime: form.value.startTime || shift.startTime,
        endTime: form.value.endTime || shift.endTime,
        shiftType: (shift.color === 'orange' ? 'mid' : (shift.color === 'purple' ? 'night' : 'day')) as 'day' | 'mid' | 'night',
        members: form.value.members || [],
      } as Schedule
      all[idx] = updated
      // 更新关联的值班记录
      autoCreateDutyRecord(updated)
    }
    message.success('更新成功')
  } else {
    const newSchedule: Schedule = {
      id: 's' + Date.now(),
      teamId: form.value.teamId!,
      teamName: form.value.teamName!,
      date: form.value.date!,
      shiftType: (shift.color === 'orange' ? 'mid' : (shift.color === 'purple' ? 'night' : 'day')) as 'day' | 'mid' | 'night',
      shiftId: shift.id,
      shiftName: shift.name,
      startTime: shift.startTime,
      endTime: shift.endTime,
      members: form.value.members || [],
      enterpriseId: userStore.currentUser?.enterpriseId || '',
    }
    all.push(newSchedule)
    // 自动生成值班记录
    autoCreateDutyRecord(newSchedule)
    message.success('新增成功')
  }
  saveSchedules(all)
  loadData()
  modalVisible.value = false
}

function handleCancel() { modalVisible.value = false }

function deleteSchedule(id: string) {
  // 先删除关联的值班记录
  autoRemoveDutyRecord(id)
  const all = getSchedules().filter(s => s.id !== id)
  saveSchedules(all)
  loadData()
  message.success('删除成功')
}
</script>

<style scoped>
.team-card {
  padding: 10px 12px;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
}
.team-card:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 6px rgba(24, 144, 255, 0.15);
}
.team-card.active {
  border-color: #1890ff;
  background: #e6f7ff;
}
.calendar-grid {
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  overflow: hidden;
}
.calendar-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
}
.calendar-header-cell {
  padding: 8px 4px;
  text-align: center;
  font-weight: bold;
  color: #333;
  font-size: 13px;
}
.calendar-body {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}
.calendar-cell {
  min-height: 90px;
  border-right: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  padding: 4px;
  cursor: pointer;
  transition: background 0.15s;
  position: relative;
}
.calendar-cell:nth-child(7n) {
  border-right: none;
}
.calendar-cell:hover {
  background: #f5f5f5;
}
.calendar-cell.quick-add-mode:hover {
  background: #fffbe6;
}
.calendar-cell.not-current-month {
  background: #fafafa;
  color: #ccc;
}
.calendar-cell.is-today .cell-date {
  background: #1890ff;
  color: #fff;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cell-date {
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 2px;
  color: #333;
}
.cell-events {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.event-item {
  font-size: 11px;
  padding: 1px 4px;
  border-radius: 3px;
  border: 1px solid;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  justify-content: space-between;
  cursor: pointer;
  flex-wrap: wrap;
}
.event-item.day {
  background: #e6f7ff;
  border-color: #91d5ff;
  color: #0050b3;
}
.event-item.mid {
  background: #fff7e6;
  border-color: #ffd591;
  color: #d46b08;
}
.event-item.night {
  background: #f9f0ff;
  border-color: #d3adf7;
  color: #531dab;
}
.event-team {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}
.event-shift {
  margin-left: 2px;
  flex-shrink: 0;
}
.event-members {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  margin-top: 1px;
  width: 100%;
}
.event-member-tag {
  background: rgba(255,255,255,0.6);
  padding: 0 3px;
  border-radius: 2px;
  font-size: 10px;
  line-height: 1.6;
}
.event-item.day .event-member-tag {
  color: #0050b3;
}
.event-item.night .event-member-tag {
  color: #531dab;
}
.event-member-more {
  font-size: 10px;
  color: #999;
  line-height: 1.6;
}
</style>