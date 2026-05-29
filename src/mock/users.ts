export interface User {
  id: string
  username: string
  password: string
  role: 'admin' | 'enterprise' | 'guard'
  name: string
  enterpriseName?: string
  enterpriseId?: string
}

export const users: User[] = [
  {
    id: 'u1',
    username: 'admin',
    password: '123456',
    role: 'admin',
    name: '总管理员',
  },
  {
    id: 'u2',
    username: 'ent1',
    password: '123456',
    role: 'enterprise',
    name: '张三',
    enterpriseName: '华信消防工程有限公司',
    enterpriseId: 'e1',
  },
  {
    id: 'u3',
    username: 'ent2',
    password: '123456',
    role: 'enterprise',
    name: '李四',
    enterpriseName: '安达消防检测有限公司',
    enterpriseId: 'e2',
  },
  {
    id: 'u4',
    username: 'guard',
    password: '123456',
    role: 'guard',
    name: '值班员小王',
  },
]

export const enterprises = [
  { id: 'e1', name: '华信消防工程有限公司' },
  { id: 'e2', name: '安达消防检测有限公司' },
  { id: 'e3', name: '平安消防技术有限公司' },
]