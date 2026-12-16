import { directionLabel, type AlertEvent } from '../lib/live'
import { clockLabel } from '../lib/time'

type Props = {
  alerts: AlertEvent[]
  connected: boolean
}

export default function AlertFeed({ alerts, connected }: Props) {
  return (
    <section className="card feed-card">
      <header className="card-head">
        <h2>Live activity</h2>
        <p>
          <span className={connected ? 'dot dot-on' : 'dot'} aria-hidden="true" />
          {connected ? 'Connected to the live feed' : 'Reconnecting to the live feed'}
        </p>
      </header>

      {alerts.length === 0 ? (
        <p className="empty">No movement yet. Entries and exits show up here as they happen.</p>
      ) : (
        <ul className="alert-list">
          {alerts.map((alert) => (
            <li key={alert.eventId}>
              <span className={'severity severity-' + alert.severity}>{alert.severity}</span>
              <div className="alert-text">
                <p>
                  <strong>{alert.personName ?? 'Visitor'}</strong> {directionLabel(alert.direction)}{' '}
                  {alert.zoneName.replace(alert.siteName + ' ', '')}
                </p>
                <span className="muted">{clockLabel(alert.ts)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
