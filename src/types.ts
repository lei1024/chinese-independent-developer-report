export type SourceKey = 'products' | 'developer-tools' | 'games' | 'archive'

export type ProjectStatus = 'live' | 'building' | 'closed' | 'unknown'

export type ChangeKind = 'added' | 'updated'

export interface SourceDefinition {
  key: SourceKey
  label: string
  shortLabel: string
  description: string
  path: string
}

export interface Project {
  id: string
  name: string
  url: string
  description: string
  status: ProjectStatus
  developer: string
  developerUrl?: string
  addedAt?: string
  addedLabel: string
  source: SourceKey
}

export interface RepositoryInfo {
  stars: number
  forks: number
  watchers: number
  pushedAt: string
  defaultBranch: string
  htmlUrl: string
}

export interface CommitInfo {
  sha: string
  message: string
  author: string
  avatarUrl?: string
  date: string
  htmlUrl: string
}

export interface DashboardPayload {
  projects: Project[]
  repository: RepositoryInfo | null
  commits: CommitInfo[]
  commitSha: string
  syncedAt: string
  warnings: string[]
  fromCache?: boolean
}

export interface ProjectSnapshot {
  version: 1
  commitSha: string
  acknowledgedAt: string
  fingerprints: Record<string, string>
}

export interface ChangeSummary {
  byProject: Map<string, ChangeKind>
  added: number
  updated: number
  removed: number
}
