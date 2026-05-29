export interface AuthConfig {
  id: string
  name: string
  teamId: string
  teamName: string
  scheduleName: string
  enterpriseIds: string[]
  enterpriseNames: string[]
  createTime: string
  status: 'active' | 'inactive'
}

let initialConfigs: AuthConfig[] = [
  {
    id: 'ac1',
    name: '华信消防值守监管',
    teamId: 't1',
    teamName: '一班',
    scheduleName: '2026年5月排班',
    enterpriseIds: ['e1'],
    enterpriseNames: ['华信消防工程有限公司'],
    createTime: '2026-05-20 10:00',
    status: 'active',
  },
  {
    id: 'ac2',
    name: '安达消防值守监管',
    teamId: 't2',
    teamName: '二班',
    scheduleName: '2026年5月排班',
    enterpriseIds: ['e2', 'e3'],
    enterpriseNames: ['安达消防检测有限公司', '平安消防技术有限公司'],
    createTime: '2026-05-19 14:30',
    status: 'inactive',
  },
]

export function getAuthConfigs(): AuthConfig[] {
  const data = localStorage.getItem('mock_authConfigs')
  return data ? JSON.parse(data) : initialConfigs
}

export function saveAuthConfigs(configs: AuthConfig[]) {
  localStorage.setItem('mock_authConfigs', JSON.stringify(configs))
}