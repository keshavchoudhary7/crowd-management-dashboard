import { describe, expect, it } from 'vitest'
import { demographicsSeries, genderTotals, occupancySeries, percentChange } from './metrics'

const todayStart = 1_000_000_000

function bucket(utc: number, hour: number, avg: number) {
  return { utc, local: '16/12/2026 ' + String(hour).padStart(2, '0') + ':00:00', avg }
}

describe('occupancySeries', () => {
  it('puts today and yesterday on the same hourly axis', () => {
    const rows = occupancySeries(
      [
        bucket(todayStart - 3_600_000, 9, 80),
        bucket(todayStart + 3_600_000, 9, 100),
        bucket(todayStart + 7_200_000, 10, 120),
      ],
      todayStart,
    )

    expect(rows).toEqual([
      { label: '09:00', today: 100, yesterday: 80 },
      { label: '10:00', today: 120, yesterday: undefined },
    ])
  })
})

describe('demographics', () => {
  const buckets = [
    { utc: todayStart - 3_600_000, local: '15/12/2026 22:00:00', male: 40, female: 10 },
    { utc: todayStart + 3_600_000, local: '16/12/2026 09:00:00', male: 60, female: 20 },
    { utc: todayStart + 7_200_000, local: '16/12/2026 10:00:00', male: 30, female: 30 },
  ]

  it('charts only today', () => {
    expect(demographicsSeries(buckets, todayStart)).toEqual([
      { label: '09:00', male: 60, female: 20 },
      { label: '10:00', male: 30, female: 30 },
    ])
  })

  it('totals today for the split', () => {
    const totals = genderTotals(buckets, todayStart)
    expect(totals.male).toBe(90)
    expect(totals.female).toBe(50)
    expect(Math.round(totals.maleShare)).toBe(64)
  })
})

describe('percentChange', () => {
  it('compares against yesterday', () => {
    expect(percentChange(120, 100)).toBeCloseTo(20)
    expect(percentChange(80, 100)).toBeCloseTo(-20)
  })

  it('has nothing to compare when yesterday is zero', () => {
    expect(percentChange(120, 0)).toBeNull()
  })
})
