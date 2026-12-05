import { useMemo, useState } from 'react'
import { ArrowRight, CirclePlus, ListTodo } from 'lucide-react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import TaskCard from '../components/TaskCard.jsx'
import TaskFilters from '../components/TaskFilters.jsx'
import TaskFormDialog from '../components/TaskFormDialog.jsx'
import { useTasks } from '../hooks/useTasks.js'
import { useToast } from '../hooks/useToast.js'
import {
  DEFAULT_TASK_FILTERS,
  filterAndSortTasks,
  hasActiveTaskFilters,
} from '../services/taskFiltering.js'

export default function TasksPage() {
  const {
    addTask,
    categories,
    deleteTask,
    isReadOnly,
    restoreTask,
    storageStatus,
    tasks,
    toggleTaskCompletion,
    updateTask,
  } = useTasks()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [actionError, setActionError] = useState('')
  const [filters, setFilters] = useState(DEFAULT_TASK_FILTERS)
  const { showToast } = useToast()
  const storageNotice = {
    saved: 'Perubahan otomatis tersimpan di browser ini dan tidak disinkronkan ke perangkat lain.',
    ready: 'Penyimpanan otomatis aktif. Perubahan berikutnya akan disimpan di browser ini.',
    'write-error': 'Penyimpanan otomatis gagal. Perubahan saat ini hanya tersimpan di memori sesi.',
    unavailable: 'Penyimpanan lokal tidak tersedia. Perubahan dinonaktifkan sampai akses dapat dipulihkan.',
    'recovery-required': 'Data lokal tidak valid. Perubahan dinonaktifkan sampai data direset secara sadar.',
  }[storageStatus]
  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  )
  const filteredTasks = useMemo(
    () => filterAndSortTasks(tasks, filters),
    [filters, tasks],
  )
  const filtersActive = hasActiveTaskFilters(filters)

  function updateFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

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
    <div className="tasks-page">
      <div className="page-heading tasks-page-heading">
        <div>
          <p className="eyebrow">WORKSPACE · SEMUA TUGAS</p>
          <h1>My Tasks<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Simpan detail penting, tentukan prioritas, dan jaga pekerjaan tetap bergerak.</p>
        </div>
        <button className="primary-button" disabled={isReadOnly} onClick={openCreateDialog} type="button">
          <CirclePlus aria-hidden="true" size={17} />
          <span>Tambah tugas</span>
        </button>
      </div>

      <div className={`session-notice session-notice-${storageStatus}`} role="status">
        <span aria-hidden="true" className="notice-indicator" />
        <span>{storageNotice}</span>
      </div>

      <div className="task-list-heading">
        <div>
          <h2>Semua tugas</h2>
          <span className="task-count">
            {filtersActive ? `${filteredTasks.length} dari ${tasks.length} tugas` : `${tasks.length} tugas`}
          </span>
        </div>
        <Link className="manage-categories-link" to="/categories">
          Kelola kategori <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>

      <TaskFilters
        categories={categories}
        filters={filters}
        hasFilters={filtersActive}
        onChange={updateFilter}
        onReset={() => setFilters({ ...DEFAULT_TASK_FILTERS })}
      />

      {actionError && <p className="form-alert page-alert" role="alert">{actionError}</p>}

      {filteredTasks.length > 0 ? (
        <section aria-label="Daftar tugas" className="task-list">
          {filteredTasks.map((task) => (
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
        </section>
      ) : tasks.length === 0 && !filtersActive ? (
        <section aria-label="Daftar tugas kosong" className="task-empty-state">
          <span className="empty-icon"><ListTodo aria-hidden="true" size={23} /></span>
          <h2>Daftarmu masih kosong</h2>
          <p>Tambahkan tugas pertama beserta kategori, prioritas, atau deadline-nya.</p>
          <button className="secondary-button empty-add-button" disabled={isReadOnly} onClick={openCreateDialog} type="button">
            <CirclePlus aria-hidden="true" size={16} />
            Tambah tugas pertama
          </button>
        </section>
      ) : (
        <section aria-label="Tidak ada hasil tugas" className="task-empty-state task-filter-empty-state">
          <span className="empty-icon"><ListTodo aria-hidden="true" size={23} /></span>
          <h2>Tidak ada tugas yang cocok</h2>
          <p>Ubah pencarian atau filter untuk melihat tugas lainnya.</p>
          <button
            className="secondary-button empty-add-button"
            onClick={() => setFilters({ ...DEFAULT_TASK_FILTERS })}
            type="button"
          >
            Bersihkan filter
          </button>
        </section>
      )}

      {dialogOpen && (
        <TaskFormDialog
          categories={categories}
          key={editingTask?.id ?? 'new-task'}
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
