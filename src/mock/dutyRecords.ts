export interface DutyRecord {
  id: string
  scheduleId: string    // 关联排班ID
  date: string
  teamName: string
  shiftType: 'day' | 'mid' | 'night'
  shiftName: string     // 班次名称
  leader: string
  members: string[]
  content: string
  status: 'normal' | 'abnormal'
  remark: string
}

const initialRecords: DutyRecord[] = [
  { id: 'dr1', scheduleId: 's1', date: '2026-05-21', teamName: '一班', shiftType: 'day',   shiftName: '白班', leader: '赵队长', members: ['赵队长', '张三', '王五', '周七', '吴九'], content: '设备巡检正常，泵房运行状态良好', status: 'normal', remark: '' },
  { id: 'dr2', scheduleId: 's2', date: '2026-05-21', teamName: '二班', shiftType: 'mid',   shiftName: '中班', leader: '钱队长', members: ['钱队长', '李四', '赵六', '陈八', '郑十'], content: '夜间巡检，消防系统运行正常', status: 'normal', remark: '' },
  { id: 'dr3', scheduleId: 's3', date: '2026-05-22', teamName: '三班', shiftType: 'day',   shiftName: '白班', leader: '孙队长', members: ['孙队长', '刘一', '黄二'], content: '发现2号泵压力异常，已报修处理', status: 'abnormal', remark: '已联系维修部门' },
  { id: 'dr4', scheduleId: 's4', date: '2026-05-22', teamName: '一班', shiftType: 'night', shiftName: '夜班', leader: '赵队长', members: ['赵队长', '张三', '王五', '周七', '吴九'], content: '夜班巡查，值班人员在岗', status: 'normal', remark: '' },
]

export function getDutyRecords(): DutyRecord[] {
  const data = localStorage.getItem('mock_dutyRecords')
  return data ? JSON.parse(data) : initialRecords
}

export function saveDutyRecords(records: DutyRecord[]) {
  localStorage.setItem('mock_dutyRecords', JSON.stringify(records))
}

/** 根据排班自动生成值班记录（排班保存时调用） */
export function autoCreateDutyRecord(schedule: { id: string, teamId: string, teamName: string, date: string, shiftType: 'day' | 'mid' | 'night', shiftName: string, startTime: string, endTime: string, members: string[] }) {
  const records = getDutyRecords()
  // 检查是否已存在相同排班ID的记录
  const exist = records.find(r => r.scheduleId === schedule.id)
  if (exist) {
    // 更新已有记录的人员和班次信息
    exist.members = schedule.members
    exist.teamName = schedule.teamName
    exist.shiftName = schedule.shiftName
    exist.shiftType = schedule.shiftType
    saveDutyRecords(records)
    return
  }
  // 新建值班记录
  const leader = schedule.members[0] || ''
  const newRecord: DutyRecord = {
    id: 'dr' + Date.now(),
    scheduleId: schedule.id,
    date: schedule.date,
    teamName: schedule.teamName,
    shiftType: schedule.shiftType,
    shiftName: schedule.shiftName,
    leader,
    members: [...schedule.members],
    content: '',
    status: 'normal',
    remark: '',
  }
  records.push(newRecord)
  saveDutyRecords(records)
}

/** 删除排班时同步删除关联的值班记录 */
export function autoRemoveDutyRecord(scheduleId: string) {
  let records = getDutyRecords()
  records = records.filter(r => r.scheduleId !== scheduleId)
  saveDutyRecords(records)
}
