export interface Scene {
  id: string
  name: string
  type: 'fire_control' | 'pump_room' | 'evacuation' | 'equipment'
  typeName: string
  location: string
  status: 'operational' | 'warning' | 'error'
  enterpriseId: string
  createTime: string
}

export interface SceneMark {
  id: string
  sceneId: string
  x: number
  y: number
  label: string
  deviceName: string
  params: Record<string, string>
}

const initialScenes: Scene[] = [
  { id: 'sc1', name: '消防泵房', type: 'pump_room', typeName: '泵房', location: 'A栋负一层', status: 'operational', enterpriseId: 'e1', createTime: '2026-05-01 09:00' },
  { id: 'sc2', name: '消防控制室', type: 'fire_control', typeName: '消防控制室', location: 'A栋一层', status: 'operational', enterpriseId: 'e1', createTime: '2026-05-01 09:00' },
  { id: 'sc3', name: '疏散通道-东', type: 'evacuation', typeName: '疏散通道', location: 'A栋东侧', status: 'warning', enterpriseId: 'e2', createTime: '2026-05-02 10:00' },
]

const initialMarks: SceneMark[] = [
  { id: 'm1', sceneId: 'sc1', x: 30, y: 40, label: '1号消防泵', deviceName: '1号主消防泵', params: { status: '运行中', pressure: '0.85MPa', flow: '45L/s' } },
  { id: 'm2', sceneId: 'sc1', x: 70, y: 40, label: '2号消防泵', deviceName: '2号备用泵', params: { status: '待机', pressure: '0MPa', flow: '0L/s' } },
  { id: 'm3', sceneId: 'sc1', x: 50, y: 70, label: '控制柜', deviceName: '消防泵控制柜', params: { mode: '自动', voltage: '380V', current: '120A' } },
  { id: 'm4', sceneId: 'sc2', x: 30, y: 50, label: '高位水箱', deviceName: '18m³高位水箱', params: { level: '85%', capacity: '18m³', temperature: '20°C' } },
  { id: 'm5', sceneId: 'sc2', x: 70, y: 50, label: '进水阀门', deviceName: '进水电动阀门', params: { status: '开启', opening: '100%', pressure: '0.3MPa' } },
  { id: 'm6', sceneId: 'sc3', x: 40, y: 40, label: '消防主机', deviceName: '火灾报警控制器', params: { mode: '自动', status: '正常', batteryLevel: '95%' } },
  { id: 'm7', sceneId: 'sc3', x: 60, y: 40, label: '值班人员', deviceName: '当班人员', params: { name: '张三', phone: '13800001001', inService: '是' } },
]

export function getScenes(): Scene[] {
  const data = localStorage.getItem('mock_scenes')
  return data ? JSON.parse(data) : initialScenes
}

export function saveScenes(data: Scene[]) {
  localStorage.setItem('mock_scenes', JSON.stringify(data))
}

export function getSceneMarks(sceneId: string): SceneMark[] {
  const data = localStorage.getItem('mock_sceneMarks')
  const marks: SceneMark[] = data ? JSON.parse(data) : initialMarks
  return marks.filter(m => m.sceneId === sceneId)
}

export function saveSceneMarks(marks: SceneMark[]) {
  localStorage.setItem('mock_sceneMarks', JSON.stringify(marks))
}