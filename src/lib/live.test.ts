import { describe, expect, it } from 'vitest'
import { ALERT_LIMIT, addAlert, directionLabel, type AlertEvent } from './live'

function alert(overrides: Partial<AlertEvent> = {}): AlertEvent {
  return {
    ts: 1_700_000_000_000,
    eventId: 'event-1',
    direction: 'entry',
    personName: 'Marshall Kuhic',
    severity: 'low',
    zoneId: 'zone-1',
    zoneName: 'Dubai Mall LOW Zone',
    siteId: 'site-1',
    siteName: 'Dubai Mall',
    ...overrides,
  }
}

describe('addAlert', () => {
  it('drops activity from other sites', () => {
    const current = [alert()]
    expect(addAlert(current, alert({ eventId: 'event-2', siteId: 'site-2' }), 'site-1')).toBe(current)
  })

  it('puts the newest alert on top and ignores repeats', () => {
    const first = alert({ eventId: 'event-1' })
    const second = alert({ eventId: 'event-2' })

    let feed = addAlert([], first, 'site-1')
    feed = addAlert(feed, second, 'site-1')
    feed = addAlert(feed, second, 'site-1')

    expect(feed.map((item) => item.eventId)).toEqual(['event-2', 'event-1'])
  })

  it('keeps the feed to the newest 30', () => {
    let feed: AlertEvent[] = []
    for (let index = 0; index < ALERT_LIMIT + 5; index += 1) {
      feed = addAlert(feed, alert({ eventId: 'event-' + index }), 'site-1')
    }

    expect(feed).toHaveLength(ALERT_LIMIT)
    expect(feed[0].eventId).toBe('event-' + (ALERT_LIMIT + 4))
  })
})

describe('directionLabel', () => {
  it('reads like the operator expects', () => {
    expect(directionLabel('entry')).toBe('entered')
    expect(directionLabel('exit')).toBe('left')
    expect(directionLabel('zone-entry')).toBe('entered zone')
  })
})
