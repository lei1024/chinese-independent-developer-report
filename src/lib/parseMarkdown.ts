import type {
  Project,
  ProjectStatus,
  SourceDefinition,
} from '../types'

const DATE_HEADING_RE = /^###\s+(.+?)\s*$/
const DEVELOPER_HEADING_RE = /^####\s+(.+?)\s*$/
const PROJECT_LINE_RE = /^\s*[*-]\s+(?:(:white_check_mark:|:clock8:|:x:|✅|🕗|❌)\s*)?(.+)$/
const MARKDOWN_LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^\s)]+(?:\([^)]*\)[^\s)]*)?)\)/g

function parseDateLabel(label: string): string | undefined {
  const chinese = label.match(
    /(20\d{2})\s*年\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*(?:日|号))?/,
  )
  const delimited = label.match(/(20\d{2})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?/)
  const match = chinese ?? delimited

  if (!match) return undefined

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3] ?? 1)

  if (month < 1 || month > 12 || day < 1 || day > 31) return undefined

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function stripMarkdown(value: string): string {
  return value
    .replace(MARKDOWN_LINK_RE, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function statusFromMarker(marker?: string): ProjectStatus {
  if (marker === ':white_check_mark:' || marker === '✅') return 'live'
  if (marker === ':clock8:' || marker === '🕗') return 'building'
  if (marker === ':x:' || marker === '❌') return 'closed'
  return 'unknown'
}

function normalizeProjectId(url: string): string {
  try {
    const parsed = new URL(url)
    parsed.hash = ''
    parsed.search = ''
    return `${parsed.hostname}${parsed.pathname}`.replace(/\/+$/, '').toLowerCase()
  } catch {
    return url.toLowerCase()
  }
}

function findLinks(value: string) {
  return [...value.matchAll(MARKDOWN_LINK_RE)].map((match) => ({
    label: match[1].trim(),
    url: match[2],
    index: match.index ?? 0,
    end: (match.index ?? 0) + match[0].length,
  }))
}

function parseDeveloper(value: string) {
  const links = findLinks(value)
  const githubLink = links.find(({ url }) => {
    try {
      return new URL(url).hostname === 'github.com'
    } catch {
      return false
    }
  })
  const namePart = value.split(/\s+-\s+\[/, 1)[0]

  return {
    name: stripMarkdown(namePart) || '匿名开发者',
    url: githubLink?.url,
  }
}

export function parseProjectMarkdown(
  markdown: string,
  source: SourceDefinition,
): Project[] {
  const withoutComments = markdown.replace(/<!--[\s\S]*?-->/g, '')
  const projects: Project[] = []
  let dateLabel = ''
  let addedAt: string | undefined
  let developer = '匿名开发者'
  let developerUrl: string | undefined

  for (const line of withoutComments.split(/\r?\n/)) {
    const dateHeading = line.match(DATE_HEADING_RE)
    if (dateHeading) {
      const parsedDate = parseDateLabel(dateHeading[1])
      if (parsedDate) {
        dateLabel = stripMarkdown(dateHeading[1])
        addedAt = parsedDate
        developer = '匿名开发者'
        developerUrl = undefined
      }
      continue
    }

    const developerHeading = line.match(DEVELOPER_HEADING_RE)
    if (developerHeading && addedAt) {
      const parsedDeveloper = parseDeveloper(developerHeading[1])
      developer = parsedDeveloper.name
      developerUrl = parsedDeveloper.url
      continue
    }

    const projectLine = line.match(PROJECT_LINE_RE)
    if (!projectLine || !addedAt) continue

    const links = findLinks(projectLine[2])
    const primaryLink = links[0]
    if (!primaryLink) continue

    const description = stripMarkdown(
      projectLine[2]
        .slice(primaryLink.end)
        .replace(/^\s*[:：\-–—]\s*/, '')
        .replace(/\s*-\s+\[(?:查看仓库|更多介绍|GitHub 源码|技术架构拆解)[^\]]*\]\([^)]+\)\s*$/i, ''),
    )

    projects.push({
      id: normalizeProjectId(primaryLink.url),
      name: stripMarkdown(primaryLink.label),
      url: primaryLink.url,
      description: description || '上游列表暂未提供项目介绍。',
      status: statusFromMarker(projectLine[1]),
      developer,
      developerUrl,
      addedAt,
      addedLabel: dateLabel,
      source: source.key,
    })
  }

  return projects
}
