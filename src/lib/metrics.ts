import type { DemographicsBucket, OccupancyBucket } from '../api/client'
import { hourFromLocalString, hourLabel } from './time'

export type OccupancyRow = {
  label: string
  today?: number
  yesterday?: number
}

// Both days are keyed by hour of the site's local day, so the two lines sit on
// the same axis and "is today busier than yesterday" is a straight read.
export function occupancySeries(buckets: OccupancyBucket[], todayStart: number): OccupancyRow[] {
  const today = new Map<number, number>()
  const yesterday = new Map<number, number>()

  for (const bucket of buckets) {
    const hour = hourFromLocalString(bucket.local)
    if (bucket.utc >= todayStart) {
      today.set(hour, bucket.avg)
    } else {
      yesterday.set(hour, bucket.avg)
    }
  }

  const hours = [...new Set([...today.keys(), ...yesterday.keys()])].sort((a, b) => a - b)
  return hours.map((hour) => ({
    label: hourLabel(hour),
    today: today.get(hour),
    yesterday: yesterday.get(hour),
  }))
}

export type DemographicsRow = {
  label: string
  male: number
  female: number
}

export function demographicsSeries(buckets: DemographicsBucket[], todayStart: number): DemographicsRow[] {
  return buckets
    .filter((bucket) => bucket.utc >= todayStart)
    .map((bucket) => ({
      label: hourLabel(hourFromLocalString(bucket.local)),
      male: bucket.male,
      female: bucket.female,
    }))
}

export function genderTotals(buckets: DemographicsBucket[], todayStart: number) {
  let male = 0
  let female = 0

  for (const bucket of buckets) {
    if (bucket.utc < todayStart) continue
    male += bucket.male
    female += bucket.female
  }

  const total = male + female
  return { male, female, maleShare: total === 0 ? 0 : (male / total) * 100 }
}

export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null
  return ((current - previous) / previous) * 100
}

export function formatChange(change: number | null, unit = '%'): string | null {
  if (change === null) return null
  const rounded = Math.abs(change).toFixed(1)
  if (Number(rounded) === 0) return 'flat vs yesterday'
  const sign = change > 0 ? '+' : '-'
  return sign + rounded + unit + ' vs yesterday'
}

export function formatCount(value: number): string {
  return value.toLocaleString('en-IN')
}

export function formatMinutes(value: number): string {
  if (value < 60) return value.toFixed(1) + ' min'
  const hours = Math.floor(value / 60)
  const minutes = Math.round(value % 60)
  return hours + 'h ' + minutes + 'm'
}
