export function formatCount(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    notation: value >= 10_000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatRelativeTime(value?: string): string {
  if (!value) return '暂无记录'
  const time = new Date(value).getTime()
  const delta = time - Date.now()
  const absolute = Math.abs(delta)
  const formatter = new Intl.RelativeTimeFormat('zh-CN', { numeric: 'auto' })

  if (absolute < 60_000) return '刚刚'
  if (absolute < 3_600_000) return formatter.format(Math.round(delta / 60_000), 'minute')
  if (absolute < 86_400_000) return formatter.format(Math.round(delta / 3_600_000), 'hour')
  if (absolute < 2_592_000_000) return formatter.format(Math.round(delta / 86_400_000), 'day')

  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}

export function isWithinDays(value: string | undefined, days: number): boolean {
  if (!value) return false
  const delta = Date.now() - new Date(`${value}T00:00:00+08:00`).getTime()
  return delta >= 0 && delta <= days * 86_400_000
}

export function getHostname(value: string): string {
  try {
    return new URL(value).hostname.replace(/^www\./, '')
  } catch {
    return value
  }
}
