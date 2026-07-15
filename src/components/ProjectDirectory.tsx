import { ArrowUpRight, Search, X } from 'lucide-react'
import { SOURCE_DEFINITIONS, STATUS_LABELS } from '../config'
import { getHostname, isWithinDays } from '../lib/format'
import type { ChangeKind, Project, ProjectStatus } from '../types'

type FreshnessFilter = 'all' | 'recent' | 'changed'
type SortMode = 'newest' | 'name'

interface ProjectDirectoryProps {
  projects: Project[]
  totalMatches: number
  query: string
  status: ProjectStatus | 'all'
  freshness: FreshnessFilter
  sort: SortMode
  changes: Map<string, ChangeKind>
  hasMore: boolean
  onQueryChange: (value: string) => void
  onStatusChange: (value: ProjectStatus | 'all') => void
  onFreshnessChange: (value: FreshnessFilter) => void
  onSortChange: (value: SortMode) => void
  onLoadMore: () => void
  onReset: () => void
}

const sourceLabels = Object.fromEntries(
  SOURCE_DEFINITIONS.map((source) => [source.key, source.shortLabel]),
) as Record<Project['source'], string>

function formatAddedDate(value?: string) {
  if (!value) return '日期未知'
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${value}T00:00:00+08:00`))
}

function ProjectRow({
  project,
  change,
}: {
  project: Project
  change?: ChangeKind
}) {
  const hostname = getHostname(project.url)
  const recent = isWithinDays(project.addedAt, 7)

  return (
    <article className="project-row">
      <span className="project-mark" aria-hidden="true">
        <span>{project.name.slice(0, 1).toUpperCase()}</span>
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.hidden = true
          }}
        />
      </span>

      <div className="project-primary">
        <div className="project-name-line">
          <a href={project.url} target="_blank" rel="noreferrer">
            {project.name}
          </a>
          {change ? (
            <span className={`change-tag ${change}`}>
              {change === 'added' ? '新增' : '有更新'}
            </span>
          ) : recent ? (
            <span className="recent-label">近期收录</span>
          ) : null}
        </div>
        <p>{project.description}</p>
        <div className="project-mobile-meta">
          <span>{project.developer}</span>
          <span>{sourceLabels[project.source]}</span>
          <span>{formatAddedDate(project.addedAt)}</span>
        </div>
      </div>

      <div className="project-developer">
        <span>开发者</span>
        {project.developerUrl ? (
          <a href={project.developerUrl} target="_blank" rel="noreferrer">
            {project.developer}
          </a>
        ) : (
          <strong>{project.developer}</strong>
        )}
      </div>

      <div className="project-date">
        <span>{sourceLabels[project.source]}</span>
        <time dateTime={project.addedAt}>{formatAddedDate(project.addedAt)}</time>
      </div>

      <div className="project-status" title={STATUS_LABELS[project.status]}>
        <i className={project.status} aria-hidden="true" />
        <span>{STATUS_LABELS[project.status]}</span>
      </div>

      <a
        className="project-open"
        href={project.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`访问 ${project.name}`}
        title={`访问 ${hostname}`}
      >
        <ArrowUpRight size={17} />
      </a>
    </article>
  )
}

export function ProjectDirectory({
  projects,
  totalMatches,
  query,
  status,
  freshness,
  sort,
  changes,
  hasMore,
  onQueryChange,
  onStatusChange,
  onFreshnessChange,
  onSortChange,
  onLoadMore,
  onReset,
}: ProjectDirectoryProps) {
  return (
    <section className="directory" aria-labelledby="directory-heading">
      <div className="directory-heading-row">
        <div>
          <h2 id="directory-heading">项目目录</h2>
          <span>找到 {totalMatches} 个项目</span>
        </div>
        <div className="freshness-tabs" aria-label="项目变化筛选">
          {(
            [
              ['all', '全部'],
              ['recent', '近 7 天'],
              ['changed', '有变化'],
            ] as const
          ).map(([value, label]) => (
            <button
              className={freshness === value ? 'active' : ''}
              type="button"
              key={value}
              onClick={() => onFreshnessChange(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="filterbar">
        <label className="search-field">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">搜索项目</span>
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="搜索项目、开发者或介绍"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="清空搜索"
              title="清空搜索"
            >
              <X size={15} />
            </button>
          ) : null}
        </label>

        <label className="select-field">
          <span>状态</span>
          <select
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value as ProjectStatus | 'all')
            }
          >
            <option value="all">全部状态</option>
            <option value="live">已上线</option>
            <option value="building">开发中</option>
            <option value="closed">已关闭</option>
            <option value="unknown">状态未知</option>
          </select>
        </label>

        <label className="select-field">
          <span>排序</span>
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value as SortMode)}
          >
            <option value="newest">最近收录</option>
            <option value="name">项目名称</option>
          </select>
        </label>
      </div>

      <div className="project-table">
        <div className="project-table-head" aria-hidden="true">
          <span>项目</span>
          <span>开发者</span>
          <span>来源 / 收录</span>
          <span>状态</span>
          <span />
        </div>

        {projects.length ? (
          <div className="project-rows">
            {projects.map((project) => (
              <ProjectRow
                key={project.id}
                project={project}
                change={changes.get(project.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={24} />
            <h3>没有匹配的项目</h3>
            <p>调整关键词或筛选条件后再试。</p>
            <button type="button" onClick={onReset}>
              清除筛选
            </button>
          </div>
        )}
      </div>

      {hasMore ? (
        <button className="load-more" type="button" onClick={onLoadMore}>
          加载更多项目
          <span>
            {projects.length} / {totalMatches}
          </span>
        </button>
      ) : null}
    </section>
  )
}
