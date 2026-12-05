import { CalendarDays, Check, Circle, ListChecks, Pencil, Repeat2, Trash2 } from 'lucide-react'
import { PRIORITIES } from '../constants/taskOptions.js'
import { RECURRENCE_FREQUENCIES } from '../services/taskRecurrence.js'

function formatDeadline(deadline) {
  const [year, month, day] = deadline.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function getLocalDateString() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function TaskCard({ category, disabled = false, onDelete, onEdit, onToggle, task }) {
  const isCompleted = task.status === 'completed'
  const isOverdue = task.deadline && task.deadline < getLocalDateString() && !isCompleted
  const priority = PRIORITIES.find((item) => item.value === task.priority)
  const completedSubtasks = task.subtasks.filter((subtask) => subtask.completed).length
  const subtaskProgress = task.subtasks.length
    ? Math.round((completedSubtasks / task.subtasks.length) * 100)
    : 0
  const recurrenceFrequency = RECURRENCE_FREQUENCIES.find(
    (frequency) => frequency.value === task.recurrence?.frequency,
  )

  return (
    <article
      className={`task-card${isCompleted ? ' task-card-completed' : ''}`}
      data-task-id={task.id}
    >
      <button
        aria-label={isCompleted ? `Pulihkan tugas: ${task.title}` : `Selesaikan tugas: ${task.title}`}
        className={`task-complete-button${isCompleted ? ' is-completed' : ''}`}
        disabled={disabled}
        onClick={() => onToggle(task.id)}
        title={isCompleted ? 'Tandai belum selesai' : 'Tandai selesai'}
        type="button"
      >
        {isCompleted ? <Check aria-hidden="true" size={15} /> : <Circle aria-hidden="true" size={19} />}
      </button>

      <div className="task-card-main">
        <div className="task-title-row">
          <h2 className={isCompleted ? 'is-struck' : ''}>{task.title}</h2>
          <span className={`priority-badge priority-${task.priority}`}>
            <span aria-hidden="true" className="priority-dot" />
            {priority?.label ?? 'Sedang'}
          </span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span className={`category-badge category-${category?.color ?? 'violet'}`}>
            {category?.name ?? 'Other'}
          </span>
          {task.deadline && (
            <span className={`task-deadline${isOverdue ? ' is-overdue' : ''}`}>
              <CalendarDays aria-hidden="true" size={13} />
              {isOverdue ? 'Terlambat · ' : 'Deadline · '}
              <time dateTime={task.deadline}>{formatDeadline(task.deadline)}</time>
            </span>
          )}
          {isCompleted && task.completedAt && (
            <span className="task-completed-label">Selesai</span>
          )}
          {recurrenceFrequency && (
            <span className="task-recurrence-label">
              <Repeat2 aria-hidden="true" size={12} />
              {recurrenceFrequency.label}
            </span>
          )}
        </div>
        {task.subtasks.length > 0 && (
          <div
            aria-label={`${completedSubtasks} dari ${task.subtasks.length} subtugas selesai, ${subtaskProgress}%`}
            className="task-subtask-progress"
          >
            <ListChecks aria-hidden="true" size={13} />
            <span>{completedSubtasks}/{task.subtasks.length} subtugas · {subtaskProgress}%</span>
            <progress aria-label={`${subtaskProgress}% subtugas selesai`} max="100" value={subtaskProgress} />
          </div>
        )}
      </div>

      <div aria-label={`Aksi untuk ${task.title}`} className="task-card-actions" role="group">
        <button
          aria-label={`Edit tugas: ${task.title}`}
          className="icon-button task-action-button"
          disabled={disabled}
          onClick={() => onEdit(task)}
          title="Edit tugas"
          type="button"
        >
          <Pencil aria-hidden="true" size={15} />
        </button>
        <button
          aria-label={`Hapus tugas: ${task.title}`}
          className="icon-button task-action-button task-delete-button"
          disabled={disabled}
          onClick={() => onDelete(task)}
          title="Hapus tugas"
          type="button"
        >
          <Trash2 aria-hidden="true" size={15} />
        </button>
      </div>
    </article>
  )
}
