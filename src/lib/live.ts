export type AlertEvent = {
  ts: number
  eventId: string
  direction: string
  personName?: string
  severity: string
  zoneId: string
  zoneName: string
  siteId: string
  siteName: string
}

export type OccupancyEvent = {
  ts: number
  siteId: string
  siteOccupancy: number
  zoneId: string
  zoneOccupancy: number
  genderCount?: { male: number; female: number }
}

export const ALERT_LIMIT = 30

// The server broadcasts every site, so anything for another site is dropped here.
export function addAlert(current: AlertEvent[], incoming: AlertEvent, siteId: string): AlertEvent[] {
  if (incoming.siteId !== siteId) return current
  if (current.some((alert) => alert.eventId === incoming.eventId)) return current
  return [incoming, ...current].slice(0, ALERT_LIMIT)
}

export function directionLabel(direction: string): string {
  switch (direction) {
    case 'entry':
      return 'entered'
    case 'exit':
      return 'left'
    case 'zone-entry':
      return 'entered zone'
    case 'zone-exit':
      return 'left zone'
    default:
      return direction
  }
}
