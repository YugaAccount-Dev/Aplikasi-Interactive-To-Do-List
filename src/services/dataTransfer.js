import { isValidUuid } from './taskValidation.js'
import {
  loadAppData,
  STORAGE_KEY,
  STORAGE_VERSION,
  validateAppData,
} from './appStorage.js'

export function serializeAppData(data, timestamp = new Date().toISOString()) {
  const validation = validateAppData(data)
  if (!validation.valid) throw new Error(validation.error)

  return JSON.stringify({
    version: STORAGE_VERSION,
    updatedAt: timestamp,
    tasks: data.tasks,
    categories: data.categories,
  }, null, 2)
}

export function parseImportedData(serialized) {
  let payload
  try {
    payload = JSON.parse(serialized)
  } catch {
    throw new Error('File impor bukan JSON yang valid.')
  }

  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Struktur file impor tidak dikenali.')
  }

  if (payload.version === STORAGE_VERSION) {
    const validation = validateAppData(payload)
    if (!validation.valid) throw new Error(validation.error)
    return { tasks: payload.tasks, categories: payload.categories }
  }

  if (payload.version === undefined || payload.version === 0 || payload.version === 1) {
    const memoryStorage = {
      value: serialized,
      getItem(key) {
        return key === STORAGE_KEY ? this.value : null
      },
      setItem(key, value) {
        if (key === STORAGE_KEY) this.value = value
      },
    }
    const loaded = loadAppData(memoryStorage)
    if (loaded.status === 'saved') return loaded.data
    throw new Error(loaded.error ?? 'Data impor tidak valid.')
  }

  throw new Error(`Versi data ${payload.version} tidak didukung aplikasi ini.`)
}

function getUniqueId(createId, usedIds) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const id = createId()
    if (!isValidUuid(id) || usedIds.has(id.toLowerCase())) continue
    usedIds.add(id.toLowerCase())
    return id
  }
  throw new Error('Tidak dapat membuat ID unik untuk data impor.')
}

function normalizedName(name) {
  return name.trim().toLocaleLowerCase()
}

function getRecurringOccurrenceKey(task) {
  return task.recurrence
    ? `${task.recurrence.seriesId.toLowerCase()}:${task.recurrence.occurrenceDate}`
    : null
}

export function mergeAppData(current, incoming, createId = () => globalThis.crypto.randomUUID()) {
  const categories = [...current.categories]
  const tasks = [...current.tasks]
  const usedIds = new Set([
    ...categories.map((category) => category.id),
    ...tasks.flatMap((task) => [task.id, ...task.subtasks.map((subtask) => subtask.id)]),
  ].map((id) => id.toLowerCase()))
  const categoriesByName = new Map(
    categories.map((category) => [normalizedName(category.name), category.id]),
  )
  const importedCategoryIds = new Map()
  let addedCategories = 0

  for (const category of incoming.categories) {
    const existingId = categoriesByName.get(normalizedName(category.name))
    if (existingId) {
      importedCategoryIds.set(category.id, existingId)
      continue
    }

    const id = usedIds.has(category.id.toLowerCase())
      ? getUniqueId(createId, usedIds)
      : category.id
    usedIds.add(id.toLowerCase())
    categories.push({ ...category, id })
    categoriesByName.set(normalizedName(category.name), id)
    importedCategoryIds.set(category.id, id)
    addedCategories += 1
  }

  const existingTaskIds = new Set(tasks.map((task) => task.id.toLowerCase()))
  const recurringOccurrences = new Set(
    tasks.map(getRecurringOccurrenceKey).filter(Boolean),
  )
  let addedTasks = 0
  let skippedTasks = 0

  for (const task of incoming.tasks) {
    const taskId = task.id.toLowerCase()
    const occurrenceKey = getRecurringOccurrenceKey(task)
    if (existingTaskIds.has(taskId)
      || (occurrenceKey && recurringOccurrences.has(occurrenceKey))) {
      skippedTasks += 1
      continue
    }

    const id = usedIds.has(taskId) ? getUniqueId(createId, usedIds) : task.id
    usedIds.add(id.toLowerCase())
    const subtasks = task.subtasks.map((subtask) => {
      const subtaskId = subtask.id.toLowerCase()
      const nextId = usedIds.has(subtaskId) ? getUniqueId(createId, usedIds) : subtask.id
      usedIds.add(nextId.toLowerCase())
      return { ...subtask, id: nextId }
    })
    const categoryId = importedCategoryIds.get(task.categoryId)
    if (!categoryId) throw new Error('Kategori salah satu tugas impor tidak ditemukan.')

    tasks.unshift({ ...task, id, categoryId, subtasks })
    existingTaskIds.add(taskId)
    if (occurrenceKey) recurringOccurrences.add(occurrenceKey)
    addedTasks += 1
  }

  const data = { tasks, categories }
  const validation = validateAppData(data)
  if (!validation.valid) throw new Error(validation.error)

  return { data, addedCategories, addedTasks, skippedTasks }
}
