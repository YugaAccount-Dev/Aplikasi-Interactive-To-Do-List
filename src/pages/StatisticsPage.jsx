import { ArrowRight, BarChart3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductivityMetrics from '../components/ProductivityMetrics.jsx'
import WeeklyCompletionChart from '../components/WeeklyCompletionChart.jsx'
import { useTasks } from '../hooks/useTasks.js'

export default function StatisticsPage() {
  const { categories, tasks } = useTasks()
  const categoryStats = categories
    .map((category) => ({
      ...category,
      count: tasks.filter((task) => task.categoryId === category.id).length,
    }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name))
  const maximumCount = Math.max(1, ...categoryStats.map((category) => category.count))

  return (
    <div className="statistics-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">INSIGHTS · AKTIVITASMU</p>
          <h1>Productivity<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Lihat progres berdasarkan data tugas yang benar-benar kamu catat.</p>
        </div>
        <Link className="secondary-button statistics-tasks-link" to="/tasks">
          <span>Buka My Tasks</span>
          <ArrowRight aria-hidden="true" size={15} />
        </Link>
      </div>

      <ProductivityMetrics tasks={tasks} />
      <WeeklyCompletionChart tasks={tasks} />

      <section aria-labelledby="category-summary-title" className="analytics-card category-summary-card">
        <div className="analytics-card-heading">
          <div>
            <h2 id="category-summary-title">Tugas berdasarkan kategori</h2>
            <p>Distribusi semua tugas yang tersimpan, termasuk yang sudah selesai.</p>
          </div>
          <BarChart3 aria-hidden="true" className="analytics-heading-icon" size={19} />
        </div>
        {tasks.length === 0 ? (
          <div className="analytics-empty-state">
            <p>Statistik kategori akan muncul setelah kamu menambahkan tugas.</p>
            <Link className="text-link" to="/tasks">Buat tugas pertama <ArrowRight size={14} /></Link>
          </div>
        ) : (
          <div className="category-stat-list">
            {categoryStats.map((category) => (
              <div className="category-stat-row" key={category.id}>
                <span className={`category-badge category-${category.color}`}>{category.name}</span>
                <div
                  aria-label={`${category.count} tugas`}
                  className="category-stat-track"
                  role="img"
                >
                  <span style={{ width: `${(category.count / maximumCount) * 100}%` }} />
                </div>
                <strong>{category.count}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
