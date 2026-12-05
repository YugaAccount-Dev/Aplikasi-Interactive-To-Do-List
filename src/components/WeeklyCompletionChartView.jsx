import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getWeeklyCompletionSeries } from '../services/productivityStats.js'

export default function WeeklyCompletionChartView({ tasks }) {
  const data = getWeeklyCompletionSeries(tasks)

  return (
    <section aria-labelledby="weekly-chart-title" className="analytics-card weekly-chart-card">
      <div className="analytics-card-heading">
        <div>
          <h2 id="weekly-chart-title">Produktivitas mingguan</h2>
          <p>Jumlah tugas yang diselesaikan dalam 7 hari terakhir.</p>
        </div>
        <span className="chart-period">7 HARI</span>
      </div>
      <div aria-label="Grafik tugas selesai per hari" className="weekly-chart">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart accessibilityLayer data={data} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="label"
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              tickLine={false}
              width={32}
            />
            <Tooltip
              contentStyle={{
                border: '1px solid var(--border)',
                borderRadius: 9,
                background: 'var(--surface)',
                color: 'var(--text)',
                fontSize: 12,
              }}
              formatter={(value) => [`${value} tugas`, 'Selesai']}
              labelFormatter={(label, payload) => payload?.[0]?.payload.date ?? label}
            />
            <Bar dataKey="completed" fill="var(--accent)" maxBarSize={34} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
