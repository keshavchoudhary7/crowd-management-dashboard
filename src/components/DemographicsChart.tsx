import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DemographicsRow } from '../lib/metrics'

type Props = {
  rows: DemographicsRow[]
  maleShare: number
}

export default function DemographicsChart({ rows, maleShare }: Props) {
  return (
    <section className="card chart-card">
      <header className="card-head">
        <h2>Demographics</h2>
        <p>
          Male and female visitors per hour today
          {rows.length > 0 && (
            <span className="split">
              {maleShare.toFixed(0)}% male / {(100 - maleShare).toFixed(0)}% female
            </span>
          )}
        </p>
      </header>

      <div className="chart-body">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eaf0" />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} interval="preserveStartEnd" tickMargin={8} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} width={44} allowDecimals={false} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}
              formatter={(value: number, name: string) => [value.toFixed(1), name]}
            />
            <Legend wrapperStyle={{ fontSize: 13 }} />
            <Bar dataKey="male" name="Male" stackId="visitors" fill="#2563eb" isAnimationActive={false} />
            <Bar dataKey="female" name="Female" stackId="visitors" fill="#e11d48" radius={[3, 3, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
