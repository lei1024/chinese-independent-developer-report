import { ExternalLink, Github, RefreshCw } from 'lucide-react'
import { REPOSITORY_URL } from '../config'

interface TopBarProps {
  isRefreshing: boolean
  onRefresh: () => void
}

export function TopBar({ isRefreshing, onRefresh }: TopBarProps) {
  return (
    <header className="topbar">
      <a className="brand" href="#top" aria-label="返回项目列表顶部">
        <span className="brand-mark" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>
          <strong>独立观察</strong>
          <small>INDIE WATCH</small>
        </span>
      </a>

      <div className="topbar-actions">
        <span className="monitor-status">
          <i aria-hidden="true" />
          每 15 分钟检查
        </span>
        <a
          className="icon-button"
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="在 GitHub 查看源仓库"
          title="查看源仓库"
        >
          <Github size={18} />
          <ExternalLink className="corner-icon" size={9} />
        </a>
        <button
          className="sync-button"
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={isRefreshing ? 'is-spinning' : ''} size={16} />
          {isRefreshing ? '同步中' : '立即同步'}
        </button>
      </div>
    </header>
  )
}
