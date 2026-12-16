import { describe, expect, it } from 'vitest'
import { dayWindows, formatSiteTime, startOfDayInZone } from './time'

describe('startOfDayInZone', () => {
  const at = new Date('2026-12-16T16:00:00Z')

  it('lands on midnight in the site timezone', () => {
    expect(new Date(startOfDayInZone('Asia/Kolkata', at)).toISOString()).toBe('2026-12-15T18:30:00.000Z')
    expect(new Date(startOfDayInZone('Asia/Dubai', at)).toISOString()).toBe('2026-12-15T20:00:00.000Z')
  })

  it('keeps yesterday the same length as today', () => {
    const windows = dayWindows('Asia/Kolkata', at)
    expect(windows.now - windows.todayStart).toBe(windows.yesterdayEnd - windows.yesterdayStart)
    expect(windows.todayStart - windows.yesterdayStart).toBe(24 * 60 * 60 * 1000)
  })
})

describe('formatSiteTime', () => {
  it('reads the API timestamp format', () => {
    expect(formatSiteTime('16/12/2026 15:56:26')).toBe('16 Dec 2026, 15:56')
    expect(formatSiteTime(null)).toBe('n/a')
  })
})
