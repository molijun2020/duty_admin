export interface Schedule {
  id: string
  teamId: string
  teamName: string
  date: string
  shiftType: 'day' | 'mid' | 'night'
  shiftId: string       // 关联班次ID
  shiftName: string     // 班次名称（冗余，方便展示）
  startTime: string
  endTime: string
  members: string[]
  enterpriseId: string
}

const initialSchedules: Schedule[] = [
  { id: 's1', teamId: 't1', teamName: '一班', date: '2026-05-21', shiftType: 'day',   shiftId: 'shift1', shiftName: '白班', startTime: '08:00', endTime: '16:00', members: ['赵队长', '张三', '王五', '周七', '吴九'], enterpriseId: '' },
  { id: 's2', teamId: 't2', teamName: '二班', date: '2026-05-21', shiftType: 'mid',   shiftId: 'shift2', shiftName: '中班', startTime: '16:00', endTime: '00:00', members: ['钱队长', '李四', '赵六', '陈八', '郑十'], enterpriseId: '' },
  { id: 's3', teamId: 't3', teamName: '三班', date: '2026-05-22', shiftType: 'day',   shiftId: 'shift1', shiftName: '白班', startTime: '08:00', endTime: '16:00', members: ['孙队长', '刘一', '黄二'], enterpriseId: '' },
  { id: 's4', teamId: 't1', teamName: '一班', date: '2026-05-22', shiftType: 'night', shiftId: 'shift3', shiftName: '夜班', startTime: '00:00', endTime: '08:00', members: ['赵队长', '张三', '王五', '周七', '吴九'], enterpriseId: '' },
  { id: 's5', teamId: 't2', teamName: '二班', date: '2026-05-23', shiftType: 'day',   shiftId: 'shift1', shiftName: '白班', startTime: '08:00', endTime: '16:00', members: ['钱队长', '李四', '赵六', '陈八', '郑十'], enterpriseId: '' },
]

export function getSchedules(enterpriseId?: string): Schedule[] {
  const data = localStorage.getItem('mock_schedules')
  const schedules: Schedule[] = data ? JSON.parse(data) : [...initialSchedules]
  if (enterpriseId) {
    return schedules.filter(s => s.enterpriseId === enterpriseId)
  }
  return schedules
}

export function saveSchedules(schedules: Schedule[]) {
  localStorage.setItem('mock_schedules', JSON.stringify(schedules))
}