export interface Team {
  id: string
  name: string
  leader: string
  members: string[]
  phone: string
  enterpriseId: string
  description: string
}

const initialTeams: Team[] = [
  { id: 't1', name: '一班', leader: '赵队长', members: ['赵队长', '张三', '王五', '周七', '吴九'], phone: '13800001001', enterpriseId: '', description: '白班值班班组' },
  { id: 't2', name: '二班', leader: '钱队长', members: ['钱队长', '李四', '赵六', '陈八', '郑十'], phone: '13800001002', enterpriseId: '', description: '夜班值班班组' },
  { id: 't3', name: '三班', leader: '孙队长', members: ['孙队长', '刘一', '黄二'], phone: '13800001003', enterpriseId: '', description: '机动值班班组' },
]

export function getTeams(enterpriseId?: string): Team[] {
  const data = localStorage.getItem('mock_teams')
  const teams: Team[] = data ? JSON.parse(data) : [...initialTeams]
  if (enterpriseId) {
    return teams.filter(t => t.enterpriseId === enterpriseId)
  }
  return teams
}

export function saveTeams(teams: Team[]) {
  localStorage.setItem('mock_teams', JSON.stringify(teams))
}

export function getTeamById(id: string): Team | undefined {
  return getTeams().find(t => t.id === id)
}