import { formatChange, formatCount, formatMinutes, percentChange } from '../lib/metrics'

type Props = {
  liveOccupancy: number | null
  liveConnected: boolean
  footfall: { today: number; yesterday: number }
  dwell: { today: number; yesterday: number }
}

export default function SummaryCards({ liveOccupancy, liveConnected, footfall, dwell }: Props) {
  const footfallChange = formatChange(percentChange(footfall.today, footfall.yesterday))
  const dwellChange = formatChange(percentChange(dwell.today, dwell.yesterday))

  return (
    <section className="cards" aria-label="Summary">
      <article className="card metric">
        <header>
          <h2>Live occupancy</h2>
          <span className={liveConnected ? 'dot dot-on' : 'dot'} aria-hidden="true" />
        </header>
        <p className="metric-value">
          {liveOccupancy === null ? 'n/a' : formatCount(liveOccupancy)}
          <span className="metric-unit">people</span>
        </p>
        <p className="metric-note">
          {liveConnected ? 'Streaming from the site right now' : 'Waiting for the live stream'}
        </p>
      </article>

      <article className="card metric">
        <header>
          <h2>Today's footfall</h2>
        </header>
        <p className="metric-value">
          {formatCount(footfall.today)}
          <span className="metric-unit">entries</span>
        </p>
        <Change value={footfallChange} raw={footfall.today - footfall.yesterday} />
      </article>

      <article className="card metric">
        <header>
          <h2>Average dwell time</h2>
        </header>
        <p className="metric-value">{formatMinutes(dwell.today)}</p>
        <Change value={dwellChange} raw={dwell.today - dwell.yesterday} />
      </article>
    </section>
  )
}

function Change({ value, raw }: { value: string | null; raw: number }) {
  if (!value) return <p className="metric-note">No yesterday data to compare</p>
  const tone = raw > 0 ? 'up' : raw < 0 ? 'down' : 'flat'
  return <p className={'change change-' + tone}>{value}</p>
}
