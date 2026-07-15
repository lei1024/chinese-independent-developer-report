import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Check, Github, History, Sparkles, Star } from 'lucide-react'
import { ActivityPanel } from './components/ActivityPanel'
import { ProjectDirectory } from './components/ProjectDirectory'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { REPOSITORY_URL, SOURCE_DEFINITIONS } from './config'
import { useDashboardData } from './hooks/useDashboardData'
import { formatCount, formatRelativeTime, isWithinDays } from './lib/format'
import {
  createSnapshot,
  getChanges,
  loadSnapshot,
  saveSnapshot,
} from './lib/snapshot'
import type { ProjectStatus, SourceKey } from './types'

type SourceFilter = SourceKey | 'all'
type FreshnessFilter = 'all' | 'recent' | 'changed'
type SortMode = 'newest' | 'name'

const PAGE_SIZE = 30

function LoadingScreen() {
  return (
    <div className="loading-screen" aria-live="polite">
      <span className="loading-mark" aria-hidden="true" />
      <strong>正在整理上游项目</strong>
      <p>读取四个版面与最近提交…</p>
    </div>
  )
}

function App() {
  const { data, error, isLoading, isRefreshing, refresh } = useDashboardData()
  const [source, setSource] = useState<SourceFilter>('all')
  const [status, setStatus] = useState<ProjectStatus | 'all'>('all')
  const [freshness, setFreshness] = useState<FreshnessFilter>('all')
  const [sort, setSort] = useState<SortMode>('newest')
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [snapshot, setSnapshot] = useState(loadSnapshot)
  const deferredQuery = useDeferredValue(query)

  useEffect(() => {
    if (!data || snapshot) return
    const baseline = createSnapshot(data.projects, data.commitSha)
    saveSnapshot(baseline)
    setSnapshot(baseline)
  }, [data, snapshot])

  const changes = useMemo(
    () => (data ? getChanges(data.projects, snapshot) : getChanges([], null)),
    [data, snapshot],
  )

  const sourceCounts = useMemo(() => {
    const counts: Record<SourceFilter, number> = {
      all: data?.projects.length ?? 0,
      products: 0,
      'developer-tools': 0,
      games: 0,
      archive: 0,
    }
    for (const project of data?.projects ?? []) counts[project.source] += 1
    return counts
  }, [data])

  const filteredProjects = useMemo(() => {
    if (!data) return []
    const needle = deferredQuery.trim().toLocaleLowerCase('zh-CN')
    const matches = []

    for (const project of data.projects) {
      if (source !== 'all' && project.source !== source) continue
      if (status !== 'all' && project.status !== status) continue
      if (freshness === 'recent' && !isWithinDays(project.addedAt, 7)) continue
      if (freshness === 'changed' && !changes.byProject.has(project.id)) continue
      if (
        needle &&
        !`${project.name} ${project.developer} ${project.description}`
          .toLocaleLowerCase('zh-CN')
          .includes(needle)
      ) {
        continue
      }
      matches.push(project)
    }

    matches.sort((left, right) => {
      if (sort === 'name') return left.name.localeCompare(right.name, 'zh-CN')
      return (right.addedAt ?? '').localeCompare(left.addedAt ?? '')
    })
    return matches
  }, [changes.byProject, data, deferredQuery, freshness, sort, source, status])

  const updateFilter = (update: () => void) => {
    setVisibleCount(PAGE_SIZE)
    update()
  }

  const acknowledgeChanges = () => {
    if (!data) return
    const nextSnapshot = createSnapshot(data.projects, data.commitSha)
    saveSnapshot(nextSnapshot)
    setSnapshot(nextSnapshot)
  }

  const resetFilters = () => {
    setSource('all')
    setStatus('all')
    setFreshness('all')
    setSort('newest')
    setQuery('')
    setVisibleCount(PAGE_SIZE)
  }

  if (isLoading && !data) {
    return (
      <>
        <TopBar isRefreshing={false} onRefresh={() => void refresh()} />
        <LoadingScreen />
      </>
    )
  }

  if (error && !data) {
    return (
      <>
        <TopBar isRefreshing={false} onRefresh={() => void refresh()} />
        <main className="fatal-error">
          <History size={28} />
          <h1>暂时无法连接上游仓库</h1>
          <p>{error}</p>
          <button type="button" onClick={() => void refresh()}>
            重新连接
          </button>
        </main>
      </>
    )
  }

  if (!data) return null

  const recentCount = data.projects.reduce(
    (count, project) => count + Number(isWithinDays(project.addedAt, 7)),
    0,
  )
  const totalChanges = changes.added + changes.updated + changes.removed
  const activeSourceLabel =
    source === 'all'
      ? '全部项目'
      : SOURCE_DEFINITIONS.find((item) => item.key === source)?.label

  return (
    <div id="top" className="app">
      <TopBar
        isRefreshing={isRefreshing}
        onRefresh={() => void refresh(true)}
      />

      <div className="workspace">
        <Sidebar
          activeSource={source}
          sourceCounts={sourceCounts}
          syncedAt={data.syncedAt}
          commitSha={data.commitSha}
          fromCache={data.fromCache}
          onSourceChange={(value) => updateFilter(() => setSource(value))}
        />

        <main className="main-content">
          <section className="page-intro" aria-labelledby="page-title">
            <div className="intro-copy">
              <p>{activeSourceLabel}</p>
              <h1 id="page-title">中国独立开发者项目</h1>
              <span>
                持续追踪上游项目列表，把散落在 Markdown 里的产品与动态整理成可搜索目录。
              </span>
            </div>
            <a href={REPOSITORY_URL} target="_blank" rel="noreferrer">
              <Github size={16} />
              查看原始列表
            </a>
          </section>

          <section className="metrics" aria-label="项目概览">
            <div>
              <span>收录项目</span>
              <strong>{formatCount(data.projects.length)}</strong>
              <small>覆盖 4 个版面</small>
            </div>
            <div>
              <span>近 7 天新增</span>
              <strong>{formatCount(recentCount)}</strong>
              <small>按上游收录日期</small>
            </div>
            <div className={totalChanges ? 'metric-changed' : ''}>
              <span>未读变化</span>
              <strong>{formatCount(totalChanges)}</strong>
              <small>{totalChanges ? '等待确认' : '已是最新'}</small>
            </div>
            <div>
              <span>GitHub Stars</span>
              <strong>{formatCount(data.repository?.stars ?? 0)}</strong>
              <small>
                <Star size={11} fill="currentColor" />
                {formatCount(data.repository?.forks ?? 0)} 次 Fork
              </small>
            </div>
          </section>

          {totalChanges ? (
            <section className="change-banner" aria-live="polite">
              <Sparkles size={18} />
              <div>
                <strong>发现新的上游变化</strong>
                <span>
                  新增 {changes.added} · 更新 {changes.updated} · 移除 {changes.removed}
                </span>
              </div>
              <button type="button" onClick={acknowledgeChanges}>
                <Check size={15} />
                标记已读
              </button>
            </section>
          ) : null}

          {data.warnings.length ? (
            <div className="warning-note" role="status">
              {data.warnings.join('；')}
            </div>
          ) : null}

          <ProjectDirectory
            projects={filteredProjects.slice(0, visibleCount)}
            totalMatches={filteredProjects.length}
            query={query}
            status={status}
            freshness={freshness}
            sort={sort}
            changes={changes.byProject}
            hasMore={visibleCount < filteredProjects.length}
            onQueryChange={(value) => updateFilter(() => setQuery(value))}
            onStatusChange={(value) => updateFilter(() => setStatus(value))}
            onFreshnessChange={(value) =>
              updateFilter(() => setFreshness(value))
            }
            onSortChange={(value) => updateFilter(() => setSort(value))}
            onLoadMore={() => setVisibleCount((count) => count + PAGE_SIZE)}
            onReset={resetFilters}
          />
        </main>

        <div className="right-rail">
          <ActivityPanel commits={data.commits} />
          <div className="source-footnote">
            <span>数据说明</span>
            <p>
              项目名称、介绍、状态与收录日期均来自上游仓库。本站不修改原始内容。
            </p>
            <small>最新提交 {formatRelativeTime(data.repository?.pushedAt)}</small>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
