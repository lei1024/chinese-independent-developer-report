import { useCallback, useEffect, useState } from 'react'
import type { DashboardPayload } from '../types'
import { fetchDashboardData } from '../lib/github'

const REFRESH_INTERVAL = 15 * 60 * 1000

export function useDashboardData() {
  const [data, setData] = useState<DashboardPayload | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const refresh = useCallback(async (background = false) => {
    if (background) setIsRefreshing(true)
    else setIsLoading(true)

    try {
      const nextData = await fetchDashboardData()
      setData(nextData)
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '无法读取上游项目数据')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh(true)
    }, REFRESH_INTERVAL)

    return () => window.clearInterval(timer)
  }, [refresh])

  return { data, error, isLoading, isRefreshing, refresh }
}
