export interface CardConfig {
  id: string
  enterpriseId: string
  enterpriseName: string
  cardTypes: string[]
  cardTypeName: string
  title: string
  config: Record<string, any>
  published: boolean
  createTime: string
}

export const cardTypeNames: Record<string, string> = {
  pump: '泵房监测',
  waterTank: '水箱间监测',
  electricity: '用电监测',
  controller: '控制器手自动',
  guard: '企业值班人员',
}

// 每种卡片类型可选监测数据项
export interface MonitorOption {
  key: string
  label: string
  defaultValue: string
}

export const monitorOptions: Record<string, MonitorOption[]> = {
  pump: [
    { key: 'status', label: '运行状态', defaultValue: '运行中' },
    { key: 'outletPressure', label: '出水压力', defaultValue: '0.85MPa' },
    { key: 'inletPressure', label: '进水压力', defaultValue: '0.3MPa' },
    { key: 'flow', label: '流量', defaultValue: '45L/s' },
    { key: 'temperature', label: '温度', defaultValue: '25°C' },
  ],
  waterTank: [
    { key: 'level', label: '水位', defaultValue: '85%' },
    { key: 'capacity', label: '容积', defaultValue: '18m³' },
    { key: 'valveStatus', label: '阀门状态', defaultValue: '正常' },
    { key: 'inflowPressure', label: '进水压力', defaultValue: '0.3MPa' },
    { key: 'temperature', label: '温度', defaultValue: '20°C' },
  ],
  electricity: [
    { key: 'power', label: '功率', defaultValue: '125kW' },
    { key: 'current', label: '电流', defaultValue: '320A' },
    { key: 'voltage', label: '电压', defaultValue: '380V' },
    { key: 'powerFactor', label: '功率因数', defaultValue: '0.95' },
  ],
  controller: [
    { key: 'mode', label: '控制模式', defaultValue: '自动' },
    { key: 'batteryLevel', label: '电池电量', defaultValue: '98%' },
    { key: 'communicationStatus', label: '通讯状态', defaultValue: '正常' },
    { key: 'lastTestTime', label: '最后检测时间', defaultValue: '2026-05-21 08:00' },
  ],
  guard: [
    { key: 'guardName', label: '值班人员', defaultValue: '李四' },
    { key: 'phone', label: '联系电话', defaultValue: '13800001001' },
    { key: 'inService', label: '在岗状态', defaultValue: '在岗' },
  ],
}

let initialCards: CardConfig[] = [
  {
    id: 'cc1',
    enterpriseId: 'e1',
    enterpriseName: '华信消防工程有限公司',
    cardTypes: ['pump', 'waterTank'],
    cardTypeName: '泵房监测, 水箱间监测',
    title: '1号消防泵房监测',
    config: { status: '运行中', outletPressure: '0.85MPa', temperature: '25°C' },
    published: true,
    createTime: '2026-05-20 10:00',
  },
  {
    id: 'cc2',
    enterpriseId: 'e1',
    enterpriseName: '华信消防工程有限公司',
    cardTypes: ['waterTank'],
    cardTypeName: '水箱间监测',
    title: '高位水箱间监测',
    config: { level: '85%', valveStatus: '正常', inflowPressure: '0.3MPa' },
    published: true,
    createTime: '2026-05-20 10:30',
  },
  {
    id: 'cc3',
    enterpriseId: 'e2',
    enterpriseName: '安达消防检测有限公司',
    cardTypes: ['electricity', 'controller'],
    cardTypeName: '用电监测',
    title: '主配电室用电监测',
    config: { power: '125kW', current: '320A', voltage: '380V' },
    published: true,
    createTime: '2026-05-19 15:00',
  },
  {
    id: 'cc4',
    enterpriseId: 'e2',
    enterpriseName: '安达消防检测有限公司',
    cardTypes: ['controller'],
    cardTypeName: '控制器手自动',
    title: '消防控制器状态',
    config: { mode: '自动', batteryLevel: '98%', lastTestTime: '2026-05-19 08:00' },
    published: true,
    createTime: '2026-05-19 15:30',
  },
]

export function getCardConfigs(): CardConfig[] {
  const data = localStorage.getItem('mock_cardConfigs')
  return data ? JSON.parse(data) : initialCards
}

export function saveCardConfigs(configs: CardConfig[]) {
  localStorage.setItem('mock_cardConfigs', JSON.stringify(configs))
}