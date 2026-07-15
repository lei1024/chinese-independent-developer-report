import { ArrowUpRight, GitCommitHorizontal } from 'lucide-react'
import { formatRelativeTime } from '../lib/format'
import type { CommitInfo } from '../types'

interface ActivityPanelProps {
  commits: CommitInfo[]
}

export function ActivityPanel({ commits }: ActivityPanelProps) {
  return (
    <aside className="activity-panel" aria-labelledby="activity-heading">
      <div className="panel-title">
        <div>
          <GitCommitHorizontal size={17} />
          <h2 id="activity-heading">最近动态</h2>
        </div>
        <span>{commits.length} 条</span>
      </div>

      {commits.length ? (
        <ol className="commit-list">
          {commits.map((commit) => (
            <li key={commit.sha}>
              <a href={commit.htmlUrl} target="_blank" rel="noreferrer">
                <span className="commit-avatar" aria-hidden="true">
                  {commit.avatarUrl ? (
                    <img src={commit.avatarUrl} alt="" loading="lazy" />
                  ) : (
                    commit.author.slice(0, 1).toUpperCase()
                  )}
                </span>
                <span className="commit-copy">
                  <strong>{commit.message}</strong>
                  <small>
                    {commit.author} · {formatRelativeTime(commit.date)}
                  </small>
                </span>
                <ArrowUpRight className="commit-arrow" size={15} />
              </a>
            </li>
          ))}
        </ol>
      ) : (
        <p className="activity-empty">提交记录暂时不可用。</p>
      )}
    </aside>
  )
}
