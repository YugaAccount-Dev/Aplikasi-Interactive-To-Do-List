import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Clock3,
  ListTodo,
  Percent,
} from 'lucide-react'
import { getProductivityStats } from '../services/productivityStats.js'

const metricDefinitions = [
  { key: 'totalTasks', label: 'Total tasks', icon: ListTodo, tone: 'violet' },
  { key: 'completedTasks', label: 'Completed', icon: CheckCircle2, tone: 'green' },
  { key: 'pendingTasks', label: 'Pending', icon: CircleDashed, tone: 'blue' },
  { key: 'inProgressTasks', label: 'In progress', icon: Clock3, tone: 'amber' },
  { key: 'overdueTasks', label: 'Overdue', icon: AlertTriangle, tone: 'red' },
  { key: 'completionRate', label: 'Completion rate', icon: Percent, tone: 'violet' },
]

export default function ProductivityMetrics({ tasks }) {
  const stats = getProductivityStats(tasks)

  return (
    <section aria-label="Ringkasan produktivitas" className="productivity-metrics">
      {metricDefinitions.map(({ icon: Icon, key, label, tone }) => (
        <article className="metric-card" key={key}>
          <span className={`metric-icon metric-icon-${tone}`}>
            <Icon aria-hidden="true" size={17} />
          </span>
          <div className="metric-copy">
            <span>{label}</span>
            <strong>{stats[key]}{key === 'completionRate' ? '%' : ''}</strong>
          </div>
        </article>
      ))}
    </section>
  )
}
