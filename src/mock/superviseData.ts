export interface SuperviseItem {
  id: string
  title: string
  content: string
  enterpriseId: string
  enterpriseName: string
  status: 'pending' | 'replied' | 'overdue'
  createdAt: string
  createdBy?: string
  replyContent?: string
  replyAt?: string
  replyDeadline?: string
  guardName?: string
  dutyDate?: string
  monitorData?: string
  detail?: string
  method?: 'phone' | 'sms' | 'system'
}

const initialSuperviseData: SuperviseItem[] = [
  {
    id: 'sp1',
    title: '消防泵房压力异常',
    content: '监测到华信消防工程有限公司1号消防泵房出水压力低于0.6MPa，请立即检查并反馈处理情况。',
    enterpriseId: 'e1',
    enterpriseName: '华信消防工程有限公司',
    status: 'replied',
    createdAt: '2026-05-21 09:30',
    createdBy: '总管理值班员',
    replyContent: '已检查1号消防泵房，出水压力0.85MPa正常，传感器校准后已恢复正常读数。',
    replyAt: '2026-05-21 11:15',
  },
  {
    id: 'sp2',
    title: '用电负荷偏高预警',
    content: '安达消防检测有限公司主配电室实时功率125kW，电流320A，超出正常范围，请排查原因并反馈。',
    enterpriseId: 'e2',
    enterpriseName: '安达消防检测有限公司',
    status: 'replied',
    createdAt: '2026-05-21 10:00',
    createdBy: '总管理值班员',
    replyContent: '已排查配电室，因新增空调设备导致负荷偏高，已调整负载分配，预计恢复正常。',
    replyAt: '2026-05-21 14:30',
  },
  {
    id: 'sp3',
    title: '控制器离线告警',
    content: '平安消防技术有限公司消防控制器网络连接中断，已持续15分钟，需立即处理并反馈。',
    enterpriseId: 'e3',
    enterpriseName: '平安消防技术有限公司',
    status: 'pending',
    createdAt: '2026-05-22 08:00',
    createdBy: '总管理值班员',
  },
  {
    id: 'sp4',
    title: '夜间巡查签到异常',
    content: '华信消防工程有限公司2026-05-21夜间巡查签到记录缺失2个点位，请核查并反馈。',
    enterpriseId: 'e1',
    enterpriseName: '华信消防工程有限公司',
    status: 'pending',
    createdAt: '2026-05-22 07:00',
    createdBy: '总管理值班员',
  },
]

export function getSuperviseData(): SuperviseItem[] {
  const data = localStorage.getItem('mock_superviseData')
  return data ? JSON.parse(data) : initialSuperviseData
}

export function saveSuperviseData(data: SuperviseItem[]) {
  localStorage.setItem('mock_superviseData', JSON.stringify(data))
}

export function addSuperviseItem(item: SuperviseItem) {
  const data = getSuperviseData()
  data.push(item)
  saveSuperviseData(data)
}

export function updateSuperviseItem(id: string, updates: Partial<SuperviseItem>) {
  const data = getSuperviseData()
  const idx = data.findIndex(d => d.id === id)
  if (idx !== -1) {
    data[idx] = { ...data[idx], ...updates }
    saveSuperviseData(data)
  }
}