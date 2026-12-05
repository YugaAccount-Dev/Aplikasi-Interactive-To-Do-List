import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_TASK_FILTERS,
  filterAndSortTasks,
  hasActiveTaskFilters,
} from '../src/services/taskFiltering.js'

const tasks = [
  {
    id: 'alpha',
    title: 'Write report',
    description: 'Quarterly review',
    categoryId: 'work',
    priority: 'high',
    status: 'in-progress',
    createdAt: '2026-02-02T00:00:00.000Z',
    deadline: '2026-02-10',
  },
  {
    id: 'beta',
    title: 'Buy groceries',
    description: 'Weekly shopping',
    categoryId: 'shopping',
    priority: 'low',
    status: 'todo',
    createdAt: '2026-02-01T00:00:00.000Z',
    deadline: '',
  },
  {
    id: 'gamma',
    title: 'Review report',
    description: 'Final review',
    categoryId: 'work',
    priority: 'medium',
    status: 'completed',
    createdAt: '2026-02-03T00:00:00.000Z',
    deadline: '2026-02-05',
  },
  {
    id: 'delta',
    title: 'Pay invoice',
    description: 'Monthly expense',
    categoryId: 'personal',
    priority: 'high',
    status: 'todo',
    createdAt: '2026-02-04T00:00:00.000Z',
    deadline: '2026-02-04',
  },
]

test('combines text, status, and category filters', () => {
  const result = filterAndSortTasks(tasks, {
    ...DEFAULT_TASK_FILTERS,
    search: 'quarterly',
    status: 'in-progress',
    categoryId: 'work',
  }, '2026-02-06')

  assert.deepEqual(result.map((task) => task.id), ['alpha'])
})

test('searches task titles without case sensitivity', () => {
  const result = filterAndSortTasks(tasks, {
    ...DEFAULT_TASK_FILTERS,
    search: 'gRoCeRiEs',
  })

  assert.deepEqual(result.map((task) => task.id), ['beta'])
})

test('filters overdue tasks without treating completed work as overdue', () => {
  const result = filterAndSortTasks(tasks, {
    ...DEFAULT_TASK_FILTERS,
    deadline: 'overdue',
  }, '2026-02-06')

  assert.deepEqual(result.map((task) => task.id), ['delta'])
})

test('sorts by nearest deadline and places tasks without a deadline last', () => {
  const result = filterAndSortTasks(tasks, {
    ...DEFAULT_TASK_FILTERS,
    sort: 'deadline',
  })

  assert.deepEqual(result.map((task) => task.id), ['delta', 'gamma', 'alpha', 'beta'])
})

test('supports every sort order and detects active filters', () => {
  const sorted = filterAndSortTasks(tasks, {
    ...DEFAULT_TASK_FILTERS,
    sort: 'priority',
  })
  const newest = filterAndSortTasks(tasks, DEFAULT_TASK_FILTERS)
  const oldest = filterAndSortTasks(tasks, { ...DEFAULT_TASK_FILTERS, sort: 'oldest' })
  const byName = filterAndSortTasks(tasks, { ...DEFAULT_TASK_FILTERS, sort: 'name' })

  assert.deepEqual(sorted.map((task) => task.id), ['alpha', 'delta', 'gamma', 'beta'])
  assert.deepEqual(newest.map((task) => task.id), ['delta', 'gamma', 'alpha', 'beta'])
  assert.deepEqual(oldest.map((task) => task.id), ['beta', 'alpha', 'gamma', 'delta'])
  assert.deepEqual(byName.map((task) => task.id), ['beta', 'delta', 'gamma', 'alpha'])
  assert.equal(hasActiveTaskFilters(DEFAULT_TASK_FILTERS), false)
  assert.equal(hasActiveTaskFilters({ ...DEFAULT_TASK_FILTERS, status: 'todo' }), true)
})

test('filters by today, upcoming, and missing deadlines', () => {
  const selectDeadline = (deadline) => filterAndSortTasks(tasks, {
    ...DEFAULT_TASK_FILTERS,
    deadline,
  }, '2026-02-05').map((task) => task.id)

  assert.deepEqual(selectDeadline('today'), ['gamma'])
  assert.deepEqual(selectDeadline('upcoming'), ['alpha'])
  assert.deepEqual(selectDeadline('no-deadline'), ['beta'])
})
