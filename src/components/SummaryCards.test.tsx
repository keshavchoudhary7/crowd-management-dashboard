import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SummaryCards from './SummaryCards'

describe('SummaryCards', () => {
  it('shows live occupancy, footfall and dwell with the day comparison', () => {
    render(
      <SummaryCards
        liveOccupancy={112}
        liveConnected
        footfall={{ today: 7413, yesterday: 6000 }}
        dwell={{ today: 22.17, yesterday: 25 }}
      />,
    )

    expect(screen.getByText(/^112/)).toBeInTheDocument()
    expect(screen.getByText(/^7,413/)).toBeInTheDocument()
    expect(screen.getByText('22.2 min')).toBeInTheDocument()
    expect(screen.getByText('+23.5% vs yesterday')).toBeInTheDocument()
    expect(screen.getByText('-11.3% vs yesterday')).toBeInTheDocument()
  })

  it('says so when there is no yesterday to compare', () => {
    render(
      <SummaryCards
        liveOccupancy={null}
        liveConnected={false}
        footfall={{ today: 120, yesterday: 0 }}
        dwell={{ today: 18, yesterday: 0 }}
      />,
    )

    expect(screen.getByText(/^n\/a/)).toBeInTheDocument()
    expect(screen.getAllByText('No yesterday data to compare')).toHaveLength(2)
  })
})
