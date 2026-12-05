import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CATEGORIES } from '../src/constants/taskOptions.js'
import {
  DEMO_STORAGE_KEY,
  STORAGE_KEY,
  STORAGE_VERSION,
  clearAppData,
  createEmptyAppData,
  loadAppData,
  saveAppData,
  validateAppData,
} from '../src/services/appStorage.js'

function createMemoryStorage(initialValue = null) {
  let value = initialValue

  return {
    getItem(key) {
      return key === STORAGE_KEY ? value : null
    },
    setItem(key, nextValue) {
      if (key === STORAGE_KEY) value = nextValue
    },
    removeItem(key) {
      if (key === STORAGE_KEY) value = null
    },
    readRaw() {
      return value
    },
  }
}

function createValidData() {
  const timestamp = '2026-12-05T00:00:00.000Z'
  return {
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    tasks: [{
      id: '00000000-0000-4000-8000-000000000001',
      title: 'Review release',
      description: '',
      categoryId: 'work',
      priority: 'medium',
      status: 'todo',
      createdAt: timestamp,
      updatedAt: timestamp,
      completedAt: null,
      deadline: '2026-12-06',
      subtasks: [],
      recurrence: null,
    }],
  }
}

test('writes and reads a validated, versioned data envelope', () => {
  const storage = createMemoryStorage()
  const data = createValidData()

  saveAppData(data, storage)

  const savedPayload = JSON.parse(storage.readRaw())
  const loaded = loadAppData(storage)
  assert.equal(savedPayload.version, STORAGE_VERSION)
  assert.equal(loaded.status, 'saved')
  assert.deepEqual(loaded.data, data)
})

test('migrates valid version-zero data to the current schema', () => {
  const data = createValidData()
  const storage = createMemoryStorage(JSON.stringify({ version: 0, ...data }))

  const loaded = loadAppData(storage)
  assert.equal(loaded.status, 'saved')
  assert.deepEqual(loaded.data, data)
  assert.equal(JSON.parse(storage.readRaw()).version, STORAGE_VERSION)
})

test('migrates version-one tasks with default subtask and recurrence fields', () => {
  const data = createValidData()
  const legacyTask = { ...data.tasks[0] }
  delete legacyTask.subtasks
  delete legacyTask.recurrence
  const storage = createMemoryStorage(JSON.stringify({
    version: 1,
    tasks: [legacyTask],
    categories: data.categories,
  }))

  const loaded = loadAppData(storage)

  assert.equal(loaded.status, 'saved')
  assert.deepEqual(loaded.data, data)
  assert.equal(JSON.parse(storage.readRaw()).version, STORAGE_VERSION)
})

test('keeps valid legacy data available when migration cannot be saved', () => {
  const data = createValidData()
  const rawData = JSON.stringify({ version: 0, ...data })
  const storage = createMemoryStorage(rawData)
  storage.setItem = () => {
    throw new Error('Storage write blocked')
  }

  const loaded = loadAppData(storage)

  assert.equal(loaded.status, 'write-error')
  assert.deepEqual(loaded.data, data)
  assert.equal(loaded.error, 'Storage write blocked')
  assert.equal(storage.readRaw(), rawData)
})

test('does not overwrite malformed JSON during recovery', () => {
  const rawData = '{broken-json'
  const storage = createMemoryStorage(rawData)

  const loaded = loadAppData(storage)

  assert.equal(loaded.status, 'recovery-required')
  assert.match(loaded.error, /belum ditimpa/)
  assert.equal(storage.readRaw(), rawData)
})

test('does not overwrite data written by a newer application version', () => {
  const rawData = JSON.stringify({ version: STORAGE_VERSION + 1, tasks: [], categories: [] })
  const storage = createMemoryStorage(rawData)

  const loaded = loadAppData(storage)

  assert.equal(loaded.status, 'recovery-required')
  assert.match(loaded.error, /tidak didukung/)
  assert.equal(storage.readRaw(), rawData)
})

test('rejects invalid relations and duplicate task IDs without throwing', () => {
  const data = createValidData()
  data.tasks.push({ ...data.tasks[0], title: 'Second task' })

  assert.deepEqual(validateAppData(data), {
    valid: false,
    error: 'Terdapat ID tugas yang duplikat.',
  })
  assert.equal(validateAppData({ tasks: [], categories: [null] }).valid, false)
})

test('reports unavailable browser storage and rejects invalid writes', () => {
  const unavailableStorage = {
    getItem() {
      throw new Error('Storage disabled')
    },
  }

  assert.equal(loadAppData(unavailableStorage).status, 'unavailable')
  assert.throws(() => saveAppData({ tasks: [], categories: [] }, createMemoryStorage()))
})

test('clears only the application data key', () => {
  const storage = createMemoryStorage(JSON.stringify({ version: STORAGE_VERSION }))
  saveAppData(createValidData(), storage)

  clearAppData(storage)

  assert.equal(storage.readRaw(), null)
})

test('stores demo data under an isolated key without changing the main dataset', () => {
  const values = new Map()
  const storage = {
    getItem(key) {
      return values.get(key) ?? null
    },
    setItem(key, value) {
      values.set(key, value)
    },
    removeItem(key) {
      values.delete(key)
    },
  }
  const mainData = createValidData()
  const demoData = createEmptyAppData()

  saveAppData(mainData, storage)
  saveAppData(demoData, storage, DEMO_STORAGE_KEY)

  assert.deepEqual(loadAppData(storage).data, mainData)
  assert.deepEqual(loadAppData(storage, DEMO_STORAGE_KEY).data, demoData)
  clearAppData(storage, DEMO_STORAGE_KEY)
  assert.deepEqual(loadAppData(storage).data, mainData)
  assert.equal(loadAppData(storage, DEMO_STORAGE_KEY).status, 'ready')
})
