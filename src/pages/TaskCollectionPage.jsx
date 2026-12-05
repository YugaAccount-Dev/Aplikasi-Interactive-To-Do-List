import { useMemo, useState } from 'react'
import { ArrowRight, CirclePlus, ListTodo } from 'lucide-react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import TaskCard from '../components/TaskCard.jsx'
import TaskFormDialog from '../components/TaskFormDialog.jsx'
import { useTasks } from '../hooks/useTasks.js'
import { useToast } from '../hooks/useToast.js'
import { getTaskCollectionSections } from '../services/taskCollections.js'
import { getLocalDateKey } from '../utils/date.js'

const viewDetails = {
  today: {
    eyebrow: 'WORKSPACE · FOKUS HARI INI',
    title: 'Today',
    description: 'Tenggat hari ini, pekerjaan yang terlambat, dan progres yang kamu selesaikan hari ini.',
  },
  upcoming: {
    eyebrow: 'WORKSPACE · TANGGAL MENDATANG',
    title: 'Upcoming',
    description: 'Rencanakan tugas aktif berdasarkan deadline terdekat.',
  },
  completed: {
    eyebrow: 'WORKSPACE · RIWAYAT PROGRES',
    title: 'Completed',
    description: 'Semua tugas yang telah kamu tandai selesai.',
  },
}

export default function TaskCollectionPage({ mode }) {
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
  const { showToast } = useToast()
  const today = getLocalDateKey()
  const details = viewDetails[mode] ?? viewDetails.today
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [actionError, setActionError] = useState('')
  const sections = useMemo(
    () => getTaskCollectionSections(tasks, mode, today),
    [mode, tasks, today],
  )
  const visibleCount = sections.reduce((total, section) => total + section.tasks.length, 0)
  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  )

  function openCreateDialog() {
    setEditingTask(null)
    setDialogOpen(true)
  }

  function openEditDialog(task) {
    setEditingTask(task)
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
    <div className="task-collection-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{details.eyebrow}</p>
          <h1>{details.title}<span className="heading-period">.</span></h1>
          <p className="page-subtitle">{details.description}</p>
        </div>
        {mode !== 'completed' && (
          <button className="primary-button" disabled={isReadOnly} onClick={openCreateDialog} type="button">
            <CirclePlus aria-hidden="true" size={16} />
            Tambah tugas
          </button>
        )}
      </div>

      <div className="task-list-heading">
        <div>
          <h2>{mode === 'today' ? 'Fokus hari ini' : details.title}</h2>
          <span className="task-count">{visibleCount} tugas</span>
        </div>
        <Link className="manage-categories-link" to="/tasks">
          Semua tugas <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>

      {actionError && <p className="form-alert page-alert" role="alert">{actionError}</p>}

      {sections.length > 0 ? (
        <div className="collection-sections">
          {sections.map((section) => (
            <section aria-label={section.label} className="collection-section" key={section.id}>
              <div className="collection-section-heading">
                <h2>{section.label}</h2>
                <span>{section.tasks.length}</span>
              </div>
              <div className="task-list">
                {section.tasks.map((task) => (
                  <TaskCard
                    category={categoryById.get(task.categoryId)}
                    disabled={isReadOnly}
                    key={task.id}
                    onDelete={setTaskToDelete}
                    onEdit={openEditDialog}
                    onToggle={toggleTaskCompletion}
                    task={task}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section aria-label={`${details.title} kosong`} className="task-empty-state">
          <span className="empty-icon"><ListTodo aria-hidden="true" size={23} /></span>
          <h2>
            {mode === 'today' && 'Tidak ada yang harus dikejar hari ini'}
            {mode === 'upcoming' && 'Belum ada deadline mendatang'}
            {mode === 'completed' && 'Belum ada tugas selesai'}
          </h2>
          <p>
            {mode === 'today' && 'Tugas terlambat dan bertenggat hari ini akan muncul di sini.'}
            {mode === 'upcoming' && 'Tugas aktif dengan deadline mendatang akan muncul di sini.'}
            {mode === 'completed' && 'Tugas yang kamu selesaikan akan tercatat di halaman ini.'}
          </p>
          {mode !== 'completed' && (
            <button
              className="secondary-button empty-add-button"
              disabled={isReadOnly}
              onClick={openCreateDialog}
              type="button"
            >
              <CirclePlus aria-hidden="true" size={16} />
              Tambah tugas
            </button>
          )}
        </section>
      )}

      {dialogOpen && (
        <TaskFormDialog
          categories={categories}
          initialDeadline={mode === 'today' ? today : ''}
          key={editingTask?.id ?? `${mode}-new-task`}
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
