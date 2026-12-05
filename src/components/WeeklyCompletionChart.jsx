import { lazy, Suspense } from 'react'

const WeeklyCompletionChartView = lazy(() => import('./WeeklyCompletionChartView.jsx'))

export default function WeeklyCompletionChart({ tasks }) {
  return (
    <Suspense fallback={<div aria-live="polite" className="chart-loading" role="status">Memuat grafik...</div>}>
      <WeeklyCompletionChartView tasks={tasks} />
    </Suspense>
  )
}
