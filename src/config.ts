import type { SourceDefinition } from './types'

export const REPOSITORY_URL =
  'https://github.com/1c7/chinese-independent-developer'

export const SOURCE_DEFINITIONS: SourceDefinition[] = [
  {
    key: 'products',
    label: '产品与应用',
    shortLabel: '产品',
    description: '打开即用的网站、App 与桌面应用',
    path: 'README.md',
  },
  {
    key: 'developer-tools',
    label: '开发者工具',
    shortLabel: '开发',
    description: '命令行、开源项目与程序员工具',
    path: 'pages/README-Programmer-Edition.md',
  },
  {
    key: 'games',
    label: '独立游戏',
    shortLabel: '游戏',
    description: '独立游戏与游戏配套工具',
    path: 'pages/README-Game.md',
  },
  {
    key: 'archive',
    label: '历史归档',
    shortLabel: '归档',
    description: '2018 至 2020 年收录项目',
    path: 'pages/README-2018-2020.md',
  },
]

export const STATUS_LABELS = {
  live: '已上线',
  building: '开发中',
  closed: '已关闭',
  unknown: '状态未知',
} as const
