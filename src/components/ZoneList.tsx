import type { Zone } from '../api/client'
import type { ZoneOccupancy } from '../hooks/useLiveEvents'

type Props = {
  zones: Zone[]
  occupancy: Record<string, ZoneOccupancy>
}

export default function ZoneList({ zones, occupancy }: Props) {
  const peak = Math.max(1, ...zones.map((zone) => occupancy[zone.zoneId]?.zoneOccupancy ?? 0))

  return (
    <section className="card">
      <header className="card-head">
        <h2>Zones</h2>
        <p>People inside each zone, updated from the live feed</p>
      </header>

      <ul className="zone-list">
        {zones.map((zone) => {
          const count = occupancy[zone.zoneId]?.zoneOccupancy
          return (
            <li key={zone.zoneId}>
              <div className="zone-head">
                <span className="zone-name">{zone.name.replace(/^.*? (HIGH|MEDIUM|LOW) Zone$/, '$1 zone')}</span>
                <span className={'tag tag-' + zone.securityLevel}>{zone.securityLevel}</span>
                <span className="zone-count">{count === undefined ? 'n/a' : count}</span>
              </div>
              <div className="bar">
                <span style={{ width: ((count ?? 0) / peak) * 100 + '%' }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
