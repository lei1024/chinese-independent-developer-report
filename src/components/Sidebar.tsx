import {
  Archive,
  Boxes,
  Gamepad2,
  LayoutGrid,
  TerminalSquare,
} from 'lucide-react'
import { SOURCE_DEFINITIONS } from '../config'
import { formatRelativeTime } from '../lib/format'
import type { SourceKey } from '../types'

type SourceFilter = SourceKey | 'all'

interface SidebarProps {
  activeSource: SourceFilter
  sourceCounts: Record<SourceFilter, number>
  syncedAt?: string
  commitSha?: string
  fromCache?: boolean
  onSourceChange: (source: SourceFilter) => void
}

const SOURCE_ICONS = {
  products: LayoutGrid,
  'developer-tools': TerminalSquare,
  games: Gamepad2,
  archive: Archive,
}

export function Sidebar({
  activeSource,
  sourceCounts,
  syncedAt,
  commitSha,
  fromCache,
  onSourceChange,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="项目来源导航">
      <div className="sidebar-heading">
        <span>项目版面</span>
        <span>{sourceCounts.all}</span>
      </div>

      <nav className="source-nav">
        <button
          className={activeSource === 'all' ? 'active' : ''}
          type="button"
          onClick={() => onSourceChange('all')}
        >
          <Boxes size={17} />
          <span>全部项目</span>
          <b>{sourceCounts.all}</b>
        </button>

        {SOURCE_DEFINITIONS.map((source) => {
          const Icon = SOURCE_ICONS[source.key]
          return (
            <button
              className={activeSource === source.key ? 'active' : ''}
              type="button"
              key={source.key}
              onClick={() => onSourceChange(source.key)}
              title={source.description}
            >
              <Icon size={17} />
              <span>{source.label}</span>
              <b>{sourceCounts[source.key]}</b>
            </button>
          )
        })}
      </nav>

      <div className="sync-note">
        <span className="sync-note-label">数据状态</span>
        <div>
          <i className={fromCache ? 'cached' : ''} aria-hidden="true" />
          <strong>{fromCache ? '本地缓存' : '已连接 GitHub'}</strong>
        </div>
        <p>上次同步 {formatRelativeTime(syncedAt)}</p>
        {commitSha ? <code>{commitSha.slice(0, 7)}</code> : null}
      </div>
    </aside>
  )
}
