export interface Shift {
  id: string
  name: string          // 班次名称，如"白班"
  startTime: string     // 开始时间，如"08:00"
  endTime: string       // 结束时间，如"16:00"
  color: string         // 日历展示颜色，如"blue" | "orange" | "purple"
  enterpriseId: string  // 所属企业ID，空字符串=全局班次（admin创建）
  description: string   // 描述
  sortOrder: number     // 排序权重，越小越靠前
}

const initialShifts: Shift[] = [
  { id: 'shift1', name: '白班', startTime: '08:00', endTime: '16:00', color: 'blue',   enterpriseId: '', description: '上午8点至下午4点', sortOrder: 1 },
  { id: 'shift2', name: '中班', startTime: '16:00', endTime: '00:00', color: 'orange', enterpriseId: '', description: '下午4点至午夜0点', sortOrder: 2 },
  { id: 'shift3', name: '夜班', startTime: '00:00', endTime: '08:00', color: 'purple', enterpriseId: '', description: '午夜0点至上午8点', sortOrder: 3 },
]

export function getShifts(enterpriseId?: string): Shift[] {
  const data = localStorage.getItem('mock_shifts')
  const shifts: Shift[] = data ? JSON.parse(data) : [...initialShifts]
  if (enterpriseId) {
    // 企业端：显示全局班次 + 本企业自定义班次
    return shifts.filter(s => s.enterpriseId === '' || s.enterpriseId === enterpriseId)
  }
  return shifts
}

export function saveShifts(shifts: Shift[]) {
  localStorage.setItem('mock_shifts', JSON.stringify(shifts))
}