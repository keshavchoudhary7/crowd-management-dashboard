import { useAuth } from '../auth'
import { useSites } from '../site'
import { useLiveEvents } from '../hooks/useLiveEvents'
import { useSiteMetrics } from '../hooks/useSiteMetrics'
import { demographicsSeries, genderTotals, occupancySeries } from '../lib/metrics'
import { clockLabel } from '../lib/time'
import SummaryCards from '../components/SummaryCards'
import OccupancyChart from '../components/OccupancyChart'
import DemographicsChart from '../components/DemographicsChart'
import AlertFeed from '../components/AlertFeed'
import ZoneList from '../components/ZoneList'

export default function DashboardPage() {
  const { token } = useAuth()
  const { site, loading: sitesLoading, error: sitesError } = useSites()
  const { data, loading, error, updatedAt, reload } = useSiteMetrics(site)
  const { connected, alerts, siteOccupancy, zones } = useLiveEvents(token, site?.siteId ?? null)

  const lastBucket = data && data.occupancy.length > 0 ? data.occupancy[data.occupancy.length - 1].avg : null
  const liveOccupancy = siteOccupancy ?? (lastBucket === null ? null : Math.round(lastBucket))

  const occupancyRows = data ? occupancySeries(data.occupancy, data.windows.todayStart) : []
  const demographicRows = data ? demographicsSeries(data.demographics, data.windows.todayStart) : []
  const totals = data
    ? genderTotals(data.demographics, data.windows.todayStart)
    : { male: 0, female: 0, maleShare: 0 }

  if (sitesError) return <p className="banner banner-error">{sitesError}</p>

  if (!site) {
    return <p className="empty">{sitesLoading ? 'Loading sites...' : 'No sites are available for this account.'}</p>
  }

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h2>Overview</h2>
          <p className="muted">
            {site.city}, {site.country} · {site.timezone}
            {updatedAt ? ' · updated ' + clockLabel(updatedAt) : ''}
          </p>
        </div>
        <button type="button" className="button" onClick={() => void reload()} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && <p className="banner banner-error">{error}</p>}

      {data ? (
        <>
          <SummaryCards
            liveOccupancy={liveOccupancy}
            liveConnected={connected}
            footfall={data.footfall}
            dwell={data.dwell}
          />

          <div className="chart-grid">
            <OccupancyChart rows={occupancyRows} />
            <DemographicsChart rows={demographicRows} maleShare={totals.maleShare} />
          </div>

          <div className="split-grid">
            <ZoneList zones={site.zones} occupancy={zones} />
            <AlertFeed alerts={alerts} connected={connected} />
          </div>
        </>
      ) : (
        <p className="empty">{loading ? 'Loading dashboard...' : 'No data for this site yet.'}</p>
      )}
    </div>
  )
}
