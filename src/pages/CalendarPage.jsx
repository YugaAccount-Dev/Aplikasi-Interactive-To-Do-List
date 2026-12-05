import { useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, CirclePlus } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import TaskCard from '../components/TaskCard.jsx'
import TaskFormDialog from '../components/TaskFormDialog.jsx'
import { useTasks } from '../hooks/useTasks.js'
import { useToast } from '../hooks/useToast.js'
import { formatDateKey, getLocalDateKey } from '../utils/date.js'

const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

function getCalendarDates(month) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const mondayOffset = (firstDay.getDay() + 6) % 7
  const gridStart = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - mondayOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index)
    return { date, key: getLocalDateKey(date) }
  })
}

export default function CalendarPage() {
  const {
    addTask,
    categories,
    deleteTask,
    isReadOnly,
    restoreTask,
    tasks,
    toggleTaskCompletion,
    updateTask,
  } = useTasks()
  const today = getLocalDateKey()
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(today)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [actionError, setActionError] = useState('')
  const { showToast } = useToast()

  const calendarDates = useMemo(() => getCalendarDates(currentMonth), [currentMonth])
  const tasksByDate = useMemo(() => {
    const byDate = new Map()
    tasks.forEach((task) => {
      if (!task.deadline) return
      const dayTasks = byDate.get(task.deadline) ?? []
      dayTasks.push(task)
      byDate.set(task.deadline, dayTasks)
    })
    return byDate
  }, [tasks])
  const selectedTasks = tasksByDate.get(selectedDate) ?? []
  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  )
  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(currentMonth)
  const selectedDateLabel = formatDateKey(selectedDate, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  function changeMonth(offset) {
    const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1)
    setCurrentMonth(nextMonth)
    setSelectedDate(getLocalDateKey(nextMonth))
  }

  function selectDate(date, dateKey) {
    setSelectedDate(dateKey)
    if (date.getMonth() !== currentMonth.getMonth()
      || date.getFullYear() !== currentMonth.getFullYear()) {
      setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    }
  }

  function openCreateDialog() {
    setEditingTask(null)
    setDialogOpen(true)
  }

  function saveTask(values) {
    if (editingTask) updateTask(editingTask.id, values)
    else addTask(values)
  }

  function confirmDelete() {
    if (!taskToDelete) return
    try {
      const deletedTask = deleteTask(taskToDelete.id)
      setTaskToDelete(null)
      setActionError('')
      showToast(`"${deletedTask.title}" dihapus.`, {
        action: {
          label: 'Urungkan',
          onClick: () => restoreTask(deletedTask),
        },
      })
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Tugas tidak dapat dihapus.')
    }
  }

  return (
    <div className="calendar-page">
      <div className="page-heading calendar-page-heading">
        <div>
          <p className="eyebrow">WORKSPACE · DEADLINE</p>
          <h1>Calendar<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Lihat tenggat dan tugas berdasarkan tanggal lokal.</p>
        </div>
        <button
          className="primary-button"
          disabled={isReadOnly}
          onClick={openCreateDialog}
          type="button"
        >
          <CirclePlus aria-hidden="true" size={17} />
          <span>Tugas pada {formatDateKey(selectedDate, { day: 'numeric', month: 'short' })}</span>
        </button>
      </div>

      {actionError && <p className="form-alert page-alert" role="alert">{actionError}</p>}

      <div className="calendar-layout">
        <section aria-label={`Kalender ${monthLabel}`} className="calendar-panel">
          <header className="calendar-month-header">
            <div>
              <CalendarDays aria-hidden="true" size={17} />
              <h2>{monthLabel}</h2>
            </div>
            <div className="calendar-month-actions">
              <button
                aria-label="Bulan sebelumnya"
                className="icon-button"
                onClick={() => changeMonth(-1)}
                type="button"
              >
                <ChevronLeft aria-hidden="true" size={17} />
              </button>
              <button
                aria-label="Bulan berikutnya"
                className="icon-button"
                onClick={() => changeMonth(1)}
                type="button"
              >
                <ChevronRight aria-hidden="true" size={17} />
              </button>
            </div>
          </header>

          <div aria-hidden="true" className="calendar-weekdays">
            {weekdays.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="calendar-grid">
            {calendarDates.map(({ date, key }) => {
              const dayTasks = tasksByDate.get(key) ?? []
              const isSelected = key === selectedDate
              const isCurrentMonth = date.getMonth() === currentMonth.getMonth()
              const completedCount = dayTasks.filter((task) => task.status === 'completed').length

              return (
                <button
                  aria-label={`${formatDateKey(key, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}, ${dayTasks.length} tugas, ${completedCount} selesai`}
                  aria-pressed={isSelected}
                  className={[
                    'calendar-day',
                    isSelected && 'calendar-day-selected',
                    key === today && 'calendar-day-today',
                    !isCurrentMonth && 'calendar-day-outside',
                  ].filter(Boolean).join(' ')}
                  key={key}
                  onClick={() => selectDate(date, key)}
                  type="button"
                >
                  <span className="calendar-day-number">{date.getDate()}</span>
                  {dayTasks.length > 0 && (
                    <span aria-hidden="true" className="calendar-day-markers">
                      {dayTasks.slice(0, 3).map((task) => (
                        <span
                          className={`calendar-day-marker${task.status === 'completed' ? ' marker-completed' : ''}`}
                          key={task.id}
                        />
                      ))}
                      {dayTasks.length > 3 && (
                        <span className="calendar-day-more">+{dayTasks.length - 3}</span>
                      )}
                    </span>
                  )}
                  {dayTasks.length > 0 && (
                    <span className="calendar-day-count">{dayTasks.length}</span>
                  )}
                </button>
              )
            })}
          </div>
          <div className="calendar-legend">
            <span><i className="calendar-legend-dot" /> Belum selesai</span>
            <span><i className="calendar-legend-dot legend-completed" /> Selesai</span>
          </div>
        </section>

        <aside aria-label={`Tugas pada ${selectedDateLabel}`} className="calendar-details">
          <div className="calendar-details-heading">
            <div>
              <p className="eyebrow">TUGAS BERDASARKAN TANGGAL</p>
              <h2>{selectedDateLabel}</h2>
              <span>{selectedTasks.length} tugas</span>
            </div>
            <button
              aria-label={`Tambah tugas pada ${selectedDateLabel}`}
              className="icon-button"
              disabled={isReadOnly}
              onClick={openCreateDialog}
              type="button"
            >
              <CirclePlus aria-hidden="true" size={17} />
            </button>
          </div>
          {selectedTasks.length > 0 ? (
            <section aria-label={`Daftar tugas ${selectedDateLabel}`} className="task-list calendar-task-list">
              {selectedTasks.map((task) => (
                <TaskCard
                  category={categoryById.get(task.categoryId)}
                  disabled={isReadOnly}
                  key={task.id}
                  onDelete={setTaskToDelete}
                  onEdit={(selectedTask) => {
                    setEditingTask(selectedTask)
                    setDialogOpen(true)
                  }}
                  onToggle={toggleTaskCompletion}
                  task={task}
                />
              ))}
            </section>
          ) : (
            <div className="calendar-empty-day">
              <CalendarDays aria-hidden="true" size={20} />
              <p>Tidak ada deadline pada tanggal ini.</p>
              <button
                className="text-link"
                disabled={isReadOnly}
                onClick={openCreateDialog}
                type="button"
              >
                Tambahkan tugas
              </button>
            </div>
          )}
        </aside>
      </div>

      {dialogOpen && (
        <TaskFormDialog
          categories={categories}
          initialDeadline={selectedDate}
          key={editingTask?.id ?? selectedDate}
          onClose={() => setDialogOpen(false)}
          onSave={saveTask}
          task={editingTask}
        />
      )}
      {taskToDelete && (
        <ConfirmDialog
          description={`Tugas "${taskToDelete.title}" akan dihapus. Kamu dapat mengurungkannya selama notifikasi masih tersedia.`}
          onCancel={() => setTaskToDelete(null)}
          onConfirm={confirmDelete}
          title="Hapus tugas ini?"
        />
      )}
    </div>
  )
}
