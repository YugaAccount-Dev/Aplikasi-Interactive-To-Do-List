import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CATEGORIES } from '../src/constants/taskOptions.js'
import { createEmptyAppData } from '../src/services/appStorage.js'
import {
  mergeAppData,
  parseImportedData,
  serializeAppData,
} from '../src/services/dataTransfer.js'

const taskId = '10000000-0000-4000-8000-000000000001'
const categoryCollisionId = '30000000-0000-4000-8000-000000000001'
const subtaskCollisionId = '40000000-0000-4000-8000-000000000001'

function createTask(id, overrides = {}) {
  return {
    id,
    title: 'Review work',
    description: '',
    categoryId: 'work',
    priority: 'medium',
    status: 'todo',
    createdAt: '2026-12-05T12:00:00.000Z',
    updatedAt: '2026-12-05T12:00:00.000Z',
    completedAt: null,
    deadline: '',
    subtasks: [],
    recurrence: null,
    ...overrides,
  }
}

test('round-trips validated current backups and migrates version-one files', () => {
  const data = createEmptyAppData()
  const serialized = serializeAppData(data, '2026-12-05T12:00:00.000Z')
  assert.deepEqual(parseImportedData(serialized), data)

  const legacy = {
    version: 1,
    categories: DEFAULT_CATEGORIES,
    tasks: [createTask(taskId, { subtasks: undefined, recurrence: undefined })],
  }
  const migrated = parseImportedData(JSON.stringify(legacy))
  assert.deepEqual(migrated.tasks[0].subtasks, [])
  assert.equal(migrated.tasks[0].recurrence, null)
})

test('rejects malformed, unsupported, or invalid imports', () => {
  assert.throws(() => parseImportedData('{not json'), /JSON yang valid/)
  assert.throws(() => parseImportedData(JSON.stringify({ version: 99 })), /tidak didukung/)
  assert.throws(() => parseImportedData(JSON.stringify({ version: 2, tasks: [], categories: [] })), /Kategori penampung/)
})

test('merges without overwriting existing tasks and remaps colliding IDs', () => {
  const current = createEmptyAppData()
  current.categories.push({
    id: categoryCollisionId,
    name: 'Existing project',
    color: 'blue',
  })
  current.tasks.push(createTask(taskId, {
    categoryId: 'work',
    subtasks: [{ id: subtaskCollisionId, title: 'Existing step', completed: false }],
    recurrence: {
      frequency: 'daily',
      seriesId: taskId,
      occurrenceDate: '2026-12-05',
    },
  }))

  const incoming = createEmptyAppData()
  incoming.categories.push({
    id: '50000000-0000-4000-8000-000000000001',
    name: 'Imported project',
    color: 'blue',
  })
  incoming.tasks.push(
    createTask(taskId),
    createTask(categoryCollisionId, {
      categoryId: '50000000-0000-4000-8000-000000000001',
      subtasks: [{ id: subtaskCollisionId, title: 'Imported step', completed: false }],
    }),
    createTask('60000000-0000-4000-8000-000000000001', {
      recurrence: {
        frequency: 'daily',
        seriesId: taskId,
        occurrenceDate: '2026-12-05',
      },
    }),
  )

  let nextId = 1
  const result = mergeAppData(current, incoming, () => (
    `70000000-0000-4000-8000-${String(nextId++).padStart(12, '0')}`
  ))

  assert.equal(result.addedCategories, 1)
  assert.equal(result.addedTasks, 1)
  assert.equal(result.skippedTasks, 2)
  assert.equal(result.data.tasks.length, 2)
  assert.equal(result.data.tasks[0].id, '70000000-0000-4000-8000-000000000001')
  assert.equal(result.data.tasks[0].subtasks[0].id, '70000000-0000-4000-8000-000000000002')
  assert.equal(result.data.tasks[0].categoryId, '50000000-0000-4000-8000-000000000001')
})
