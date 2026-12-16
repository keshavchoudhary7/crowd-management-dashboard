import { useEffect, useState } from 'react'
import { fetchEntries, type EntryExitPage } from '../api/client'
import { useAuth } from '../auth'
import { useSites } from '../site'
import { dayWindows, formatSiteTime } from '../lib/time'
import Pagination from '../components/Pagination'

export default function EntriesPage() {
  const { token, signOut } = useAuth()
  const { site } = useSites()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [result, setResult] = useState<EntryExitPage | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setPage(1)
  }, [site?.siteId])

  useEffect(() => {
    if (!token || !site) return
    let active = true

    const windows = dayWindows(site.timezone)
    setLoading(true)

    fetchEntries(token, { siteId: site.siteId, fromUtc: windows.todayStart, toUtc: windows.now }, page, pageSize)
      .then((response) => {
        if (!active) return
        setResult(response)
        setError(null)
      })
      .catch((err: Error & { status?: number }) => {
        if (!active) return
        if (err.status === 401) {
          signOut()
          return
        }
        setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token, site, page, pageSize, signOut])

  if (!site) return <p className="empty">Loading site...</p>

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h2>Crowd entries</h2>
          <p className="muted">
            Visitor records for today at {site.name} ({site.timezone}). Visitors still inside have no exit time yet.
          </p>
        </div>
      </div>

      {error && <p className="banner banner-error">{error}</p>}

      <section className="card table-card">
        <div className="table-wrap">
          <table className="entries">
            <thead>
              <tr>
                <th scope="col">Visitor</th>
                <th scope="col">Gender</th>
                <th scope="col">Zone</th>
                <th scope="col">Entry</th>
                <th scope="col">Exit</th>
                <th scope="col">Dwell</th>
              </tr>
            </thead>
            <tbody>
              {result?.records.map((record) => (
                <tr key={record.personId + record.entryUtc}>
                  <td data-label="Visitor">{record.personName}</td>
                  <td data-label="Gender">{record.gender ?? 'n/a'}</td>
                  <td data-label="Zone">{record.zoneName.replace(record.zoneName.split(' ')[0] + ' ', '')}</td>
                  <td data-label="Entry">{formatSiteTime(record.entryLocal)}</td>
                  <td data-label="Exit">
                    {record.exitLocal ? formatSiteTime(record.exitLocal) : <span className="tag tag-inside">inside</span>}
                  </td>
                  <td data-label="Dwell">
                    {record.dwellMinutes === null ? 'n/a' : record.dwellMinutes.toFixed(1) + ' min'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {result && result.records.length === 0 && <p className="empty">No entries recorded yet today.</p>}

        <Pagination
          page={page}
          pageSize={pageSize}
          totalRecords={result?.totalRecords ?? 0}
          totalPages={result?.totalPages ?? 0}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size)
            setPage(1)
          }}
          busy={loading}
        />
      </section>
    </div>
  )
}
