const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Offset of a timezone from UTC, in milliseconds, at a given instant.
function zoneOffsetMs(timeZone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at)

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
  // offsets are whole minutes, and rounding drops the milliseconds of `at`
  return Math.round((asUtc - at.getTime()) / 60_000) * 60_000
}

// Midnight of the site's local day, as epoch millis.
export function startOfDayInZone(timeZone: string, at: Date = new Date()): number {
  const offset = zoneOffsetMs(timeZone, at)
  const shifted = new Date(at.getTime() + offset)
  const midnight = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate())

  // offset can differ on the far side of a DST change, so check once more
  const offsetAtMidnight = zoneOffsetMs(timeZone, new Date(midnight - offset))
  return midnight - offsetAtMidnight
}

export type DayWindows = {
  todayStart: number
  yesterdayStart: number
  yesterdayEnd: number
  now: number
}

// Yesterday's window is the same length as today's so the two are comparable.
export function dayWindows(timeZone: string, now: Date = new Date()): DayWindows {
  const todayStart = startOfDayInZone(timeZone, now)
  const yesterdayStart = startOfDayInZone(timeZone, new Date(todayStart - 1))
  return {
    todayStart,
    yesterdayStart,
    yesterdayEnd: yesterdayStart + (now.getTime() - todayStart),
    now: now.getTime(),
  }
}

// The API sends "DD/MM/YYYY HH:mm:ss" in the site's timezone.
export function formatSiteTime(value: string | null | undefined): string {
  if (!value) return 'n/a'
  const [date, time = ''] = value.split(' ')
  const [day, month, year] = date.split('/')
  return Number(day) + ' ' + MONTHS[Number(month) - 1] + ' ' + year + ', ' + time.slice(0, 5)
}

export function hourFromLocalString(local: string): number {
  const time = local.split(' ')[1] ?? ''
  return Number(time.slice(0, 2))
}

export function hourLabel(hour: number): string {
  return String(hour).padStart(2, '0') + ':00'
}

export function clockLabel(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
