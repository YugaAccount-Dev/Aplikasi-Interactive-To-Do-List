import { CATEGORY_COLORS, PRIORITIES } from '../constants/taskOptions.js'

export const MAX_TASK_TITLE_LENGTH = 120
export const MAX_TASK_DESCRIPTION_LENGTH = 1000
export const MAX_CATEGORY_NAME_LENGTH = 32
export const MAX_SUBTASKS = 20
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isValidUuid(value) {
  return typeof value === 'string' && uuidPattern.test(value)
}

export function isValidDateOnly(value) {
  if (typeof value !== 'string') return false
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  if (year < 1) return false

  const date = new Date(0)
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCFullYear(year, month - 1, day)

  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day
}

export function validateTaskInput(input, categories) {
  const errors = {}
  const values = input && typeof input === 'object' ? input : {}
  const title = typeof values.title === 'string' ? values.title.trim() : ''
  const description = typeof values.description === 'string' ? values.description.trim() : ''

  if (!title) {
    errors.title = 'Judul tugas wajib diisi.'
  } else if (title.length > MAX_TASK_TITLE_LENGTH) {
    errors.title = `Judul maksimal ${MAX_TASK_TITLE_LENGTH} karakter.`
  }

  if (typeof values.description !== 'string') {
    errors.description = 'Deskripsi tidak valid.'
  } else if (description.length > MAX_TASK_DESCRIPTION_LENGTH) {
    errors.description = `Deskripsi maksimal ${MAX_TASK_DESCRIPTION_LENGTH} karakter.`
  }

  const availableCategories = Array.isArray(categories) ? categories : []
  if (!availableCategories.some((category) => category?.id === values.categoryId)) {
    errors.categoryId = 'Pilih kategori yang tersedia.'
  }

  if (!PRIORITIES.some((priority) => priority.value === values.priority)) {
    errors.priority = 'Pilih prioritas yang tersedia.'
  }

  if (values.deadline != null && values.deadline !== ''
    && !isValidDateOnly(values.deadline)) {
    errors.deadline = 'Tanggal deadline tidak valid.'
  }

  const subtasks = values.subtasks ?? []
  if (!Array.isArray(subtasks)) {
    errors.subtasks = 'Daftar subtugas tidak valid.'
  } else if (subtasks.length > MAX_SUBTASKS) {
    errors.subtasks = `Maksimal ${MAX_SUBTASKS} subtugas per tugas.`
  } else {
    const subtaskIds = new Set()
    const invalidSubtask = subtasks.some((subtask) => {
      if (!subtask || typeof subtask !== 'object'
        || !isValidUuid(subtask.id)
        || typeof subtask.title !== 'string'
        || !subtask.title.trim()
        || subtask.title.trim().length > MAX_TASK_TITLE_LENGTH
        || typeof subtask.completed !== 'boolean') {
        return true
      }

      const id = subtask.id.toLowerCase()
      if (subtaskIds.has(id)) return true
      subtaskIds.add(id)
      return false
    })
    if (invalidSubtask) errors.subtasks = 'Judul atau identitas subtugas tidak valid.'
  }

  const recurrenceFrequency = values.recurrenceFrequency ?? values.recurrence?.frequency ?? ''
  if (!['', 'daily', 'weekly', 'monthly'].includes(recurrenceFrequency)) {
    errors.recurrenceFrequency = 'Pilih frekuensi pengulangan yang tersedia.'
  }

  return errors
}

export function validateCategoryInput(input, categories, currentId = null) {
  const errors = {}
  const values = input && typeof input === 'object' ? input : {}
  const name = typeof values.name === 'string' ? values.name.trim() : ''
  const existingCategories = Array.isArray(categories) ? categories : []

  if (!name) {
    errors.name = 'Nama kategori wajib diisi.'
  } else if (name.length > MAX_CATEGORY_NAME_LENGTH) {
    errors.name = `Nama kategori maksimal ${MAX_CATEGORY_NAME_LENGTH} karakter.`
  } else if (existingCategories.some((category) => (
    category
      && category.id !== currentId
      && typeof category.name === 'string'
      && category.name.toLowerCase() === name.toLowerCase()
  ))) {
    errors.name = 'Nama kategori sudah digunakan.'
  }

  if (!CATEGORY_COLORS.some((color) => color.value === values.color)) {
    errors.color = 'Pilih warna kategori yang tersedia.'
  }

  return errors
}

export function normalizeTaskInput(input) {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    categoryId: input.categoryId,
    priority: input.priority,
    deadline: input.deadline || '',
    subtasks: Array.isArray(input.subtasks)
      ? input.subtasks.map((subtask) => ({
          ...subtask,
          title: subtask.title.trim(),
        }))
      : [],
    recurrenceFrequency: input.recurrenceFrequency
      ?? input.recurrence?.frequency
      ?? '',
  }
}

export function normalizeCategoryInput(input) {
  return {
    name: input.name.trim(),
    color: input.color,
  }
}
