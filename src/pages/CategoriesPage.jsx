import { useMemo, useState } from 'react'
import { ArrowRight, CirclePlus, FolderOpen, Pencil, Tag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import CategoryFormDialog from '../components/CategoryFormDialog.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { OTHER_CATEGORY_ID } from '../constants/taskOptions.js'
import { useTasks } from '../hooks/useTasks.js'

export default function CategoriesPage() {
  const {
    addCategory,
    categories,
    deleteCategory,
    isReadOnly,
    tasks,
    updateCategory,
  } = useTasks()
  const fallbackCategory = categories.find((category) => category.id === OTHER_CATEGORY_ID)
  const fallbackCategoryName = fallbackCategory?.name ?? 'Other'
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [actionError, setActionError] = useState('')
  const taskCounts = useMemo(() => {
    const counts = new Map()
    tasks.forEach((task) => counts.set(task.categoryId, (counts.get(task.categoryId) ?? 0) + 1))
    return counts
  }, [tasks])

  function openCreateDialog() {
    setEditingCategory(null)
    setDialogOpen(true)
  }

  function openEditDialog(category) {
    setEditingCategory(category)
    setDialogOpen(true)
  }

  function saveCategory(values) {
    if (editingCategory) updateCategory(editingCategory.id, values)
    else addCategory(values)
  }

  function confirmDelete() {
    if (!categoryToDelete) return

    try {
      deleteCategory(categoryToDelete.id)
      setCategoryToDelete(null)
      setActionError('')
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Kategori tidak dapat dihapus.')
    }
  }

  return (
    <div className="categories-page">
      <div className="page-heading categories-page-heading">
        <div>
          <p className="eyebrow">WORKSPACE · ORGANISASI</p>
          <h1>Categories<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Kelompokkan tugas agar lebih mudah ditemukan dan dikelola.</p>
        </div>
        <button className="primary-button" disabled={isReadOnly} onClick={openCreateDialog} type="button">
          <CirclePlus aria-hidden="true" size={17} />
          <span>Kategori baru</span>
        </button>
      </div>

      <div className="category-summary">
        <span className="category-summary-icon"><FolderOpen aria-hidden="true" size={18} /></span>
        <p><strong>{categories.length} kategori</strong> tersedia untuk <strong>{tasks.length} tugas</strong>.</p>
        <Link to="/tasks">Lihat tugas <ArrowRight aria-hidden="true" size={14} /></Link>
      </div>

      {actionError && <p className="form-alert page-alert" role="alert">{actionError}</p>}

      <section aria-label="Daftar kategori" className="category-grid">
        {categories.map((category) => (
          <article className="category-card" key={category.id}>
            <div className="category-card-top">
              <span className={`category-card-icon category-${category.color}`}>
                <Tag aria-hidden="true" size={18} />
              </span>
              <div className="category-actions">
                <button
                  aria-label={`Edit kategori: ${category.name}`}
                  className="icon-button"
                  disabled={isReadOnly}
                  onClick={() => openEditDialog(category)}
                  title="Edit kategori"
                  type="button"
                >
                  <Pencil aria-hidden="true" size={15} />
                </button>
                <button
                  aria-label={`Hapus kategori: ${category.name}`}
                  className="icon-button"
                  disabled={isReadOnly || category.id === OTHER_CATEGORY_ID}
                  onClick={() => setCategoryToDelete(category)}
                  title={category.id === OTHER_CATEGORY_ID ? 'Kategori penampung wajib tersedia' : 'Hapus kategori'}
                  type="button"
                >
                  <Trash2 aria-hidden="true" size={15} />
                </button>
              </div>
            </div>
            <h2>{category.name}</h2>
            <p>
              {taskCounts.get(category.id) ?? 0}{' '}
              tugas
            </p>
          </article>
        ))}
      </section>

      <p className="category-delete-note">
        Tugas dari kategori yang dihapus akan dipindahkan ke kategori penampung{' '}
        <strong>{fallbackCategoryName}</strong>.
      </p>

      {dialogOpen && (
        <CategoryFormDialog
          category={editingCategory}
          categories={categories}
          key={editingCategory?.id ?? 'new-category'}
          onClose={() => setDialogOpen(false)}
          onSave={saveCategory}
        />
      )}

      {categoryToDelete && (
        <ConfirmDialog
          description={`Kategori "${categoryToDelete.name}" akan dihapus. ${taskCounts.get(categoryToDelete.id) ?? 0} tugas terkait akan dipindahkan ke kategori ${fallbackCategoryName}.`}
          onCancel={() => setCategoryToDelete(null)}
          onConfirm={confirmDelete}
          title="Hapus kategori ini?"
        />
      )}
    </div>
  )
}
