import { useState } from 'react'
import { Minus, Plus, Repeat2 } from 'lucide-react'
import { PRIORITIES } from '../constants/taskOptions.js'
import {
  MAX_TASK_DESCRIPTION_LENGTH,
  MAX_TASK_TITLE_LENGTH,
  MAX_SUBTASKS,
  normalizeTaskInput,
  validateTaskInput,
} from '../services/taskValidation.js'
import { RECURRENCE_FREQUENCIES } from '../services/taskRecurrence.js'
import Dialog from './Dialog.jsx'

const EMPTY_TASK = {
  title: '',
  description: '',
  categoryId: '',
  priority: 'medium',
  deadline: '',
  subtasks: [],
  recurrenceFrequency: '',
}

export default function TaskFormDialog({
  categories,
  initialDeadline = '',
  onClose,
  onSave,
  task = null,
}) {
  const [values, setValues] = useState(() => ({
    ...EMPTY_TASK,
    ...task,
    categoryId: task?.categoryId ?? categories[0]?.id ?? '',
    deadline: task?.deadline ?? initialDeadline,
    subtasks: task?.subtasks?.map((subtask) => ({ ...subtask })) ?? [],
    recurrenceFrequency: task?.recurrence?.frequency ?? '',
  }))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setFormError('')
  }

  function addSubtask() {
    if (typeof globalThis.crypto?.randomUUID !== 'function') {
      setFormError('Browser ini tidak mendukung pembuatan ID subtugas yang aman.')
      return
    }

    setValues((current) => ({
      ...current,
      subtasks: [...current.subtasks, {
        id: globalThis.crypto.randomUUID(),
        title: '',
        completed: false,
      }],
    }))
    setErrors((current) => ({ ...current, subtasks: '' }))
    setFormError('')
  }

  function updateSubtask(id, changes) {
    setValues((current) => ({
      ...current,
      subtasks: current.subtasks.map((subtask) => (
        subtask.id === id ? { ...subtask, ...changes } : subtask
      )),
    }))
    setErrors((current) => ({ ...current, subtasks: '' }))
    setFormError('')
  }

  function removeSubtask(id) {
    setValues((current) => ({
      ...current,
      subtasks: current.subtasks.filter((subtask) => subtask.id !== id),
    }))
    setErrors((current) => ({ ...current, subtasks: '' }))
    setFormError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateTaskInput(values, categories)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    try {
      onSave(normalizeTaskInput(values))
      onClose()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Tugas tidak dapat disimpan.')
    }
  }

  return (
    <Dialog onClose={onClose} title={task ? 'Edit tugas' : 'Tambah tugas'}>
      <form className="dialog-form" noValidate onSubmit={handleSubmit}>
        {formError && <p className="form-alert" role="alert">{formError}</p>}

        <div className="form-field">
          <label htmlFor="task-title">Judul tugas <span aria-hidden="true">*</span></label>
          <input
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            aria-invalid={Boolean(errors.title)}
            aria-required="true"
            autoComplete="off"
            autoFocus
            id="task-title"
            maxLength={MAX_TASK_TITLE_LENGTH + 1}
            name="title"
            onChange={updateField}
            placeholder="Contoh: Siapkan presentasi"
            value={values.title}
          />
          {errors.title && <span className="field-error" id="task-title-error">{errors.title}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="task-description">Deskripsi <span className="optional-label">Opsional</span></label>
          <textarea
            aria-describedby={errors.description ? 'task-description-error' : undefined}
            aria-invalid={Boolean(errors.description)}
            id="task-description"
            maxLength={MAX_TASK_DESCRIPTION_LENGTH + 1}
            name="description"
            onChange={updateField}
            placeholder="Tambahkan detail yang membantu..."
            rows={3}
            value={values.description}
          />
          {errors.description && (
            <span className="field-error" id="task-description-error">{errors.description}</span>
          )}
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="task-category">Kategori</label>
            <select
              aria-describedby={errors.categoryId ? 'task-category-error' : undefined}
              aria-invalid={Boolean(errors.categoryId)}
              id="task-category"
              name="categoryId"
              onChange={updateField}
              value={values.categoryId}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            {errors.categoryId && (
              <span className="field-error" id="task-category-error">{errors.categoryId}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="task-priority">Prioritas</label>
            <select
              aria-describedby={errors.priority ? 'task-priority-error' : undefined}
              aria-invalid={Boolean(errors.priority)}
              id="task-priority"
              name="priority"
              onChange={updateField}
              value={values.priority}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority.value} value={priority.value}>{priority.label}</option>
              ))}
            </select>
            {errors.priority && (
              <span className="field-error" id="task-priority-error">{errors.priority}</span>
            )}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="task-deadline">Deadline <span className="optional-label">Opsional</span></label>
          <input
            aria-describedby={errors.deadline ? 'task-deadline-error' : undefined}
            aria-invalid={Boolean(errors.deadline)}
            id="task-deadline"
            name="deadline"
            onChange={updateField}
            type="date"
            value={values.deadline ?? ''}
          />
          {errors.deadline && (
            <span className="field-error" id="task-deadline-error">{errors.deadline}</span>
          )}
        </div>

        <section aria-labelledby="task-subtasks-heading" className="subtask-editor">
          <div className="subtask-editor-heading">
            <div>
              <h3 id="task-subtasks-heading">Subtugas</h3>
              <p>{values.subtasks.length} dari {MAX_SUBTASKS} subtugas</p>
            </div>
            <button
              className="secondary-button subtask-add-button"
              disabled={values.subtasks.length >= MAX_SUBTASKS}
              onClick={addSubtask}
              type="button"
            >
              <Plus aria-hidden="true" size={14} />
              Tambah subtugas
            </button>
          </div>
          {values.subtasks.length > 0 ? (
            <ul className="subtask-editor-list">
              {values.subtasks.map((subtask, index) => (
                <li key={subtask.id}>
                  <input
                    aria-label={`Tandai subtugas ${index + 1} selesai`}
                    checked={subtask.completed}
                    onChange={(event) => updateSubtask(subtask.id, { completed: event.target.checked })}
                    type="checkbox"
                  />
                  <label className="visually-hidden" htmlFor={`subtask-title-${subtask.id}`}>
                    Judul subtugas {index + 1}
                  </label>
                  <input
                    aria-invalid={Boolean(errors.subtasks)}
                    id={`subtask-title-${subtask.id}`}
                    maxLength={MAX_TASK_TITLE_LENGTH}
                    onChange={(event) => updateSubtask(subtask.id, { title: event.target.value })}
                    placeholder={`Subtugas ${index + 1}`}
                    value={subtask.title}
                  />
                  <button
                    aria-label={`Hapus subtugas ${index + 1}`}
                    className="subtask-remove-button"
                    onClick={() => removeSubtask(subtask.id)}
                    type="button"
                  >
                    <Minus aria-hidden="true" size={15} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="subtask-empty-hint">Tambahkan langkah-langkah kecil untuk tugas ini.</p>
          )}
          {errors.subtasks && <span className="field-error">{errors.subtasks}</span>}
        </section>

        <div className="form-field recurrence-field">
          <label htmlFor="task-recurrence">
            <Repeat2 aria-hidden="true" size={14} />
            Berulang
          </label>
          <select
            id="task-recurrence"
            name="recurrenceFrequency"
            onChange={updateField}
            value={values.recurrenceFrequency}
          >
            <option value="">Tidak berulang</option>
            {RECURRENCE_FREQUENCIES.map((frequency) => (
              <option key={frequency.value} value={frequency.value}>{frequency.label}</option>
            ))}
          </select>
          <p className="form-hint">
            Tugas berikutnya dibuat saat selesai, satu periode setelah tanggal terjadwal atau hari penyelesaian.
          </p>
        </div>

        <div className="dialog-actions">
          <button className="secondary-button" onClick={onClose} type="button">Batal</button>
          <button className="primary-button" type="submit">
            {task ? 'Simpan perubahan' : 'Tambah tugas'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
