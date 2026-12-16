import { useCallback, useEffect, useState } from 'react'
import {
  fetchDemographics,
  fetchDwell,
  fetchFootfall,
  fetchOccupancy,
  type DemographicsBucket,
  type OccupancyBucket,
  type Site,
} from '../api/client'
import { dayWindows, type DayWindows } from '../lib/time'
import { useAuth } from '../auth'

export type Metrics = {
  windows: DayWindows
  footfall: { today: number; yesterday: number }
  dwell: { today: number; yesterday: number }
  occupancy: OccupancyBucket[]
  demographics: DemographicsBucket[]
}

export function useSiteMetrics(site: Site | null) {
  const { token, signOut } = useAuth()
  const [data, setData] = useState<Metrics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)

  const load = useCallback(async () => {
    if (!token || !site) return

    const windows = dayWindows(site.timezone)
    const today = { siteId: site.siteId, fromUtc: windows.todayStart, toUtc: windows.now }
    const yesterday = { siteId: site.siteId, fromUtc: windows.yesterdayStart, toUtc: windows.yesterdayEnd }

    setLoading(true)
    try {
      const [footfallToday, footfallYesterday, dwellToday, dwellYesterday, occupancy, demographics] =
        await Promise.all([
          fetchFootfall(token, today),
          fetchFootfall(token, yesterday),
          fetchDwell(token, today),
          fetchDwell(token, yesterday),
          fetchOccupancy(token, { siteId: site.siteId, fromUtc: windows.yesterdayStart, toUtc: windows.now }),
          fetchDemographics(token, today),
        ])

      setData({
        windows,
        footfall: { today: footfallToday.footfall, yesterday: footfallYesterday.footfall },
        dwell: { today: dwellToday.avgDwellMinutes, yesterday: dwellYesterday.avgDwellMinutes },
        occupancy: occupancy.buckets,
        demographics: demographics.buckets,
      })
      setUpdatedAt(Date.now())
      setError(null)
    } catch (err) {
      if ((err as { status?: number }).status === 401) {
        signOut()
        return
      }
      setError(err instanceof Error ? err.message : 'Could not load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [token, site, signOut])

  useEffect(() => {
    void load()
  }, [load])

  // footfall and dwell have no push channel, so they are re-read once a minute
  useEffect(() => {
    const id = setInterval(() => {
      void load()
    }, 60_000)
    return () => clearInterval(id)
  }, [load])

  return { data, loading, error, updatedAt, reload: load }
}
