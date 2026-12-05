import { DEFAULT_CATEGORIES, OTHER_CATEGORY_ID } from '../constants/taskOptions.js'
import {
  isValidDateOnly,
  isValidUuid,
  validateCategoryInput,
  validateTaskInput,
} from './taskValidation.js'

export const STORAGE_KEY = 'flowday-data'
export const DEMO_STORAGE_KEY = 'flowday-demo-data'
export const DEMO_MODE_KEY = 'flowday-mode'
export const STORAGE_VERSION = 2

export function createEmptyAppData() {
  return {
    tasks: [],
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isIsoTimestamp(value) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return false
  return new Date(value).toISOString() === value
}

export function validateAppData(data) {
  if (!isObject(data) || !Array.isArray(data.tasks) || !Array.isArray(data.categories)) {
    return { valid: false, error: 'Struktur data tugas atau kategori tidak sesuai.' }
  }

  const categoryIds = new Set()
  const allIds = new Set()
  const categoryNameErrors = []
  const recurringOccurrences = new Set()

  for (const category of data.categories) {
    if (!isObject(category)
      || typeof category.id !== 'string'
      || !category.id
      || typeof category.name !== 'string'
      || typeof category.color !== 'string') {
      return { valid: false, error: 'Data salah satu kategori tidak valid.' }
    }

    const id = category.id.toLowerCase()
    if (allIds.has(id)) return { valid: false, error: 'Terdapat ID kategori yang duplikat.' }
    allIds.add(id)
    categoryIds.add(category.id)

    const errors = validateCategoryInput(category, data.categories, category.id)
    if (Object.keys(errors).length > 0) categoryNameErrors.push(category.name)
  }

  if (!categoryIds.has(OTHER_CATEGORY_ID)) {
    return { valid: false, error: 'Kategori penampung wajib tersedia.' }
  }
  if (categoryNameErrors.length > 0) {
    return { valid: false, error: 'Nama atau warna kategori tidak valid atau duplikat.' }
  }

  for (const task of data.tasks) {
    if (!isObject(task)
      || typeof task.id !== 'string'
      || !isValidUuid(task.id)
      || typeof task.description !== 'string'
      || typeof task.deadline !== 'string'
      || !Array.isArray(task.subtasks)
      || (task.recurrence !== null && !isObject(task.recurrence))
      || !['todo', 'in-progress', 'completed'].includes(task.status)
      || !isIsoTimestamp(task.createdAt)
      || !isIsoTimestamp(task.updatedAt)) {
      return { valid: false, error: 'Data salah satu tugas tidak valid.' }
    }

    const id = task.id.toLowerCase()
    if (allIds.has(id)) return { valid: false, error: 'Terdapat ID tugas yang duplikat.' }
    allIds.add(id)

    for (const subtask of task.subtasks) {
      if (!isObject(subtask) || !isValidUuid(subtask.id)) {
        return { valid: false, error: 'Data salah satu subtugas tidak valid.' }
      }
      const subtaskId = subtask.id.toLowerCase()
      if (allIds.has(subtaskId)) {
        return { valid: false, error: 'Terdapat ID subtugas yang duplikat.' }
      }
      allIds.add(subtaskId)
    }

    if (task.deadline !== '' && !isValidDateOnly(task.deadline)) {
      return { valid: false, error: 'Deadline salah satu tugas tidak valid.' }
    }

    if (task.recurrence !== null) {
      const { frequency, occurrenceDate, seriesId } = task.recurrence
      if (!['daily', 'weekly', 'monthly'].includes(frequency)
        || !isValidUuid(seriesId)
        || !isValidDateOnly(occurrenceDate)) {
        return { valid: false, error: 'Aturan tugas berulang tidak valid.' }
      }
      const occurrenceKey = `${seriesId.toLowerCase()}:${occurrenceDate}`
      if (recurringOccurrences.has(occurrenceKey)) {
        return { valid: false, error: 'Terdapat tugas berulang yang terduplikasi.' }
      }
      recurringOccurrences.add(occurrenceKey)
    }

    if (task.status === 'completed') {
      if (!isIsoTimestamp(task.completedAt)) {
        return { valid: false, error: 'Waktu penyelesaian salah satu tugas tidak valid.' }
      }
    } else if (task.completedAt !== null) {
      return { valid: false, error: 'Status dan waktu penyelesaian tugas tidak sesuai.' }
    }

    const errors = validateTaskInput(task, data.categories)
    if (Object.keys(errors).length > 0) {
      return {
        valid: false,
        error: 'Judul, kategori, prioritas, subtugas, atau aturan pengulangan tugas tidak valid.',
      }
    }
  }

  return { valid: true, error: null }
}

function migrateLegacyData(payload) {
  if (!Array.isArray(payload.tasks) && !Array.isArray(payload.categories)) {
    return { valid: false, error: 'Data lama tidak memiliki struktur yang dikenali.' }
  }

  const data = {
    tasks: Array.isArray(payload.tasks)
      ? payload.tasks.map((task) => (
          isObject(task)
            ? {
                ...task,
                subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
                recurrence: task.recurrence ?? null,
              }
            : task
        ))
      : [],
    categories: Array.isArray(payload.categories)
      ? payload.categories
      : createEmptyAppData().categories,
  }
  const validation = validateAppData(data)

  return validation.valid
    ? { valid: true, data }
    : { valid: false, error: validation.error }
}

function resolveStorage(storage) {
  if (storage) return storage
  return window.localStorage
}

export function loadAppData(storage, storageKey = STORAGE_KEY) {
  let targetStorage
  let serialized
  try {
    targetStorage = resolveStorage(storage)
    serialized = targetStorage.getItem(storageKey)
  } catch {
    return {
      data: createEmptyAppData(),
      status: 'unavailable',
      error: 'Browser tidak mengizinkan aplikasi membaca penyimpanan lokal.',
    }
  }

  if (serialized === null) {
    return { data: createEmptyAppData(), status: 'ready', error: null }
  }

  let payload
  try {
    payload = JSON.parse(serialized)
  } catch {
    return {
      data: createEmptyAppData(),
      status: 'recovery-required',
      error: 'Data lokal tidak dapat dibaca. Data asli dibiarkan utuh dan belum ditimpa.',
    }
  }

  if (!isObject(payload)) {
    return {
      data: createEmptyAppData(),
      status: 'recovery-required',
      error: 'Format data lokal tidak dikenali. Data asli dibiarkan utuh dan belum ditimpa.',
    }
  }

  if (payload.version === STORAGE_VERSION) {
    const validation = validateAppData(payload)
    return validation.valid
      ? { data: { tasks: payload.tasks, categories: payload.categories }, status: 'saved', error: null }
      : {
          data: createEmptyAppData(),
          status: 'recovery-required',
          error: `${validation.error} Data asli dibiarkan utuh dan belum ditimpa.`,
        }
  }

  if (payload.version === 0 || payload.version === 1 || payload.version === undefined) {
    const migration = migrateLegacyData(payload)
    if (!migration.valid) {
      return {
        data: createEmptyAppData(),
        status: 'recovery-required',
        error: `${migration.error} Data asli dibiarkan utuh dan belum ditimpa.`,
      }
    }

    try {
      saveAppData(migration.data, targetStorage, storageKey)
      return { data: migration.data, status: 'saved', error: null }
    } catch (error) {
      return {
        data: migration.data,
        status: 'write-error',
        error: error instanceof Error ? error.message : 'Data lama belum dapat dimigrasikan.',
      }
    }
  }

  return {
    data: createEmptyAppData(),
    status: 'recovery-required',
    error: `Versi data ${payload.version} tidak didukung aplikasi ini. Data asli dibiarkan utuh dan belum ditimpa.`,
  }
}

export function saveAppData(data, storage, storageKey = STORAGE_KEY) {
  const validation = validateAppData(data)
  if (!validation.valid) throw new Error(validation.error)

  const payload = {
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    tasks: data.tasks,
    categories: data.categories,
  }
  resolveStorage(storage).setItem(storageKey, JSON.stringify(payload))
}

export function clearAppData(storage, storageKey = STORAGE_KEY) {
  resolveStorage(storage).removeItem(storageKey)
}
