import { useMemo, useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { CalendarDays, GripVertical, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PRIORITIES } from '../constants/taskOptions.js'
import { useTasks } from '../hooks/useTasks.js'

const columns = [
  { id: 'todo', label: 'To Do', hint: 'Siap untuk dikerjakan' },
  { id: 'in-progress', label: 'In Progress', hint: 'Sedang dikerjakan' },
  { id: 'completed', label: 'Completed', hint: 'Sudah diselesaikan' },
]

function findCollision(args) {
  return args.pointerCoordinates ? pointerWithin(args) : closestCorners(args)
}

function formatDeadline(deadline) {
  const [year, month, day] = deadline.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function KanbanCard({ category, disabled, onStatusChange, task }) {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
  } = useDraggable({ id: task.id, disabled })
  const priority = PRIORITIES.find((item) => item.value === task.priority)
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  return (
    <article
      className={`kanban-card${isDragging ? ' kanban-card-dragging' : ''}`}
      ref={setNodeRef}
      style={style}
    >
      <div className="kanban-card-heading">
        <h3>{task.title}</h3>
        <button
          {...attributes}
          {...listeners}
          aria-label={`Pindahkan tugas ${task.title}`}
          className="kanban-drag-handle"
          disabled={disabled}
          title="Seret atau gunakan tombol panah untuk memindahkan"
          type="button"
        >
          <GripVertical aria-hidden="true" size={17} />
        </button>
      </div>
      {task.description && <p className="kanban-card-description">{task.description}</p>}
      <div className="kanban-card-meta">
        <span className={`priority-badge priority-${task.priority}`}>
          <span aria-hidden="true" className="priority-dot" />
          {priority?.label ?? 'Sedang'}
        </span>
        <span className={`category-badge category-${category?.color ?? 'violet'}`}>
          {category?.name ?? 'Other'}
        </span>
      </div>
      {task.deadline && (
        <span className="kanban-deadline">
          <CalendarDays aria-hidden="true" size={13} />
          <time dateTime={task.deadline}>{formatDeadline(task.deadline)}</time>
        </span>
      )}
      <label className="kanban-status-field">
        <span>Pindahkan ke</span>
        <select
          disabled={disabled}
          onChange={(event) => onStatusChange(task.id, event.target.value)}
          value={task.status}
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>{column.label}</option>
          ))}
        </select>
      </label>
    </article>
  )
}

function KanbanColumn({ children, count, disabled, hint, id, label }) {
  const { isOver, setNodeRef } = useDroppable({ id, disabled })

  return (
    <section
      aria-label={`${label}, ${count} tugas`}
      className={`kanban-column kanban-column-${id}${isOver ? ' kanban-column-over' : ''}`}
      ref={setNodeRef}
    >
      <header className="kanban-column-header">
        <div>
          <h2>{label}</h2>
          <p>{hint}</p>
        </div>
        <span aria-label={`${count} tugas`} className="kanban-column-count">{count}</span>
      </header>
      <div className="kanban-column-content">
        {count > 0 ? children : <p className="kanban-column-empty">Lepaskan tugas di sini</p>}
      </div>
    </section>
  )
}

export default function KanbanPage() {
  const { categories, isReadOnly, setTaskStatus, tasks } = useTasks()
  const [activeId, setActiveId] = useState(null)
  const [actionError, setActionError] = useState('')
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )
  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  )
  const tasksByStatus = useMemo(
    () => Object.fromEntries(columns.map((column) => [
      column.id,
      tasks.filter((task) => task.status === column.id),
    ])),
    [tasks],
  )
  const activeTask = tasks.find((task) => task.id === activeId)

  function moveTask(id, status) {
    try {
      setTaskStatus(id, status)
      setActionError('')
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Status tugas tidak dapat diperbarui.')
    }
  }

  function handleDragEnd(event) {
    setActiveId(null)
    const targetStatus = event.over?.id
    if (typeof targetStatus === 'string' && columns.some((column) => column.id === targetStatus)) {
      moveTask(event.active.id, targetStatus)
    }
  }

  return (
    <div className="kanban-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE · ALUR KERJA</p>
          <h1>Kanban Board<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Pindahkan tugas antar tahap dengan drag-and-drop atau kontrol status.</p>
        </div>
        <Link className="secondary-button kanban-tasks-link" to="/tasks">
          <LayoutGrid aria-hidden="true" size={16} />
          Lihat semua tugas
        </Link>
      </div>

      {isReadOnly && (
        <p className="form-alert page-alert" role="status">
          Papan hanya dapat dibaca sampai penyimpanan lokal dipulihkan.
        </p>
      )}
      {actionError && <p className="form-alert page-alert" role="alert">{actionError}</p>}

      {tasks.length === 0 && (
        <section className="kanban-empty-state">
          <LayoutGrid aria-hidden="true" size={24} />
          <div>
            <h2>Belum ada tugas di papan</h2>
            <p>Buat tugas terlebih dahulu, lalu kelola alurnya di sini.</p>
          </div>
          <Link className="text-link" to="/tasks">Buat tugas</Link>
        </section>
      )}

      <DndContext
        collisionDetection={findCollision}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={handleDragEnd}
        onDragStart={({ active }) => setActiveId(active.id)}
        sensors={sensors}
      >
        <div aria-label="Papan Kanban" className="kanban-board">
          {columns.map((column) => (
            <KanbanColumn
              count={tasksByStatus[column.id].length}
              disabled={isReadOnly}
              hint={column.hint}
              id={column.id}
              key={column.id}
              label={column.label}
            >
              {tasksByStatus[column.id].map((task) => (
                <KanbanCard
                  category={categoryById.get(task.categoryId)}
                  disabled={isReadOnly}
                  key={task.id}
                  onStatusChange={moveTask}
                  task={task}
                />
              ))}
            </KanbanColumn>
          ))}
        </div>
        <span className="visually-hidden" aria-live="polite">
          {activeTask ? `Memindahkan ${activeTask.title}` : ''}
        </span>
      </DndContext>
    </div>
  )
}
