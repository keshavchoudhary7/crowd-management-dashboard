import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { OccupancyRow } from '../lib/metrics'

export default function OccupancyChart({ rows }: { rows: OccupancyRow[] }) {
  return (
    <section className="card chart-card">
      <header className="card-head">
        <h2>Occupancy over time</h2>
        <p>Average people on site per hour, today against yesterday</p>
      </header>

      <div className="chart-body">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eaf0" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} interval="preserveStartEnd" tickMargin={8} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} width={44} allowDecimals={false} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
              formatter={(value: number, name: string) => [value + ' people', name]}
            />
            <Legend iconType="plainline" wrapperStyle={{ fontSize: 13 }} />
            <Line
              type="monotone"
              dataKey="today"
              name="Today"
              stroke="#0f766e"
              strokeWidth={2}
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="yesterday"
              name="Yesterday"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
