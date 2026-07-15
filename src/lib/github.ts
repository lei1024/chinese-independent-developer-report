import { SOURCE_DEFINITIONS } from '../config'
import type {
  CommitInfo,
  DashboardPayload,
  RepositoryInfo,
} from '../types'
import { parseProjectMarkdown } from './parseMarkdown'

const OWNER = '1c7'
const REPOSITORY = 'chinese-independent-developer'
const BRANCH = 'master'
const API_ROOT = `https://api.github.com/repos/${OWNER}/${REPOSITORY}`
const RAW_ROOT = `https://raw.githubusercontent.com/${OWNER}/${REPOSITORY}/${BRANCH}`
const CACHE_KEY = 'indie-watch:payload:v1'

interface GitHubRepositoryResponse {
  stargazers_count: number
  forks_count: number
  subscribers_count: number
  pushed_at: string
  default_branch: string
  html_url: string
}

interface GitHubCommitResponse {
  sha: string
  html_url: string
  commit: {
    message: string
    author: { name: string; date: string }
  }
  author: { login: string; avatar_url: string } | null
}

async function fetchResponse(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    cache: 'no-store',
  })

  if (!response.ok) {
    const remaining = response.headers.get('x-ratelimit-remaining')
    const detail = remaining === '0' ? 'GitHub API 请求额度已用完' : `请求失败 (${response.status})`
    throw new Error(detail)
  }

  return response
}

async function fetchSource(path: string) {
  try {
    return await (await fetchResponse(`${RAW_ROOT}/${path}`)).text()
  } catch {
    return await (
      await fetchResponse(`${API_ROOT}/contents/${path}?ref=${BRANCH}`, {
        headers: { Accept: 'application/vnd.github.raw+json' },
      })
    ).text()
  }
}

async function fetchRepository(): Promise<RepositoryInfo> {
  const data = (await (
    await fetchResponse(API_ROOT, {
      headers: { Accept: 'application/vnd.github+json' },
    })
  ).json()) as GitHubRepositoryResponse

  return {
    stars: data.stargazers_count,
    forks: data.forks_count,
    watchers: data.subscribers_count,
    pushedAt: data.pushed_at,
    defaultBranch: data.default_branch,
    htmlUrl: data.html_url,
  }
}

async function fetchCommits(): Promise<CommitInfo[]> {
  const data = (await (
    await fetchResponse(`${API_ROOT}/commits?per_page=8`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
  ).json()) as GitHubCommitResponse[]

  return data.map((item) => ({
    sha: item.sha,
    message: item.commit.message.split('\n')[0],
    author: item.author?.login ?? item.commit.author.name,
    avatarUrl: item.author?.avatar_url,
    date: item.commit.author.date,
    htmlUrl: item.html_url,
  }))
}

function readCache(): DashboardPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as DashboardPayload) : null
  } catch {
    return null
  }
}

function writeCache(payload: DashboardPayload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // The live result remains usable if browser storage is unavailable.
  }
}

async function requestDashboardData(): Promise<DashboardPayload> {
  const warnings: string[] = []
  const [documents, repository, commits] = await Promise.all([
    Promise.all(
      SOURCE_DEFINITIONS.map(async (source) => ({
        source,
        markdown: await fetchSource(source.path),
      })),
    ),
    fetchRepository().catch((error: unknown) => {
      warnings.push(error instanceof Error ? error.message : '仓库信息暂不可用')
      return null
    }),
    fetchCommits().catch((error: unknown) => {
      warnings.push(error instanceof Error ? error.message : '提交动态暂不可用')
      return []
    }),
  ])

  const projectMap = new Map(
    documents
      .flatMap(({ markdown, source }) => parseProjectMarkdown(markdown, source))
      .map((project) => [project.id, project]),
  )
  const payload: DashboardPayload = {
    projects: [...projectMap.values()],
    repository,
    commits,
    commitSha: commits[0]?.sha ?? '',
    syncedAt: new Date().toISOString(),
    warnings: [...new Set(warnings)],
  }

  writeCache(payload)
  return payload
}

let inFlightRequest: Promise<DashboardPayload> | null = null

export async function fetchDashboardData(): Promise<DashboardPayload> {
  if (!inFlightRequest) {
    inFlightRequest = requestDashboardData().finally(() => {
      inFlightRequest = null
    })
  }

  try {
    return await inFlightRequest
  } catch (error) {
    const cached = readCache()
    if (cached) {
      return {
        ...cached,
        fromCache: true,
        warnings: ['实时同步失败，当前显示上次成功缓存。'],
      }
    }
    throw error
  }
}
