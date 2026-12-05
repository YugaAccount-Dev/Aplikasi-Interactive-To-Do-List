import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createNextRecurringTask,
  getNextRecurrenceDate,
} from '../src/services/taskRecurrence.js'

test('calculates daily, weekly, and month-end recurrence dates without timezone shifts', () => {
  assert.equal(getNextRecurrenceDate({
    frequency: 'daily',
    occurrenceDate: '2024-02-28',
  }), '2024-02-29')
  assert.equal(getNextRecurrenceDate({
    frequency: 'weekly',
    occurrenceDate: '2026-12-30',
  }), '2027-01-06')
  assert.equal(getNextRecurrenceDate({
    frequency: 'monthly',
    occurrenceDate: '2025-01-31',
  }), '2025-02-28')
})

test('creates one next occurrence and does not duplicate its series date', () => {
  let nextId = 1
  const makeId = () => `00000000-0000-4000-8000-${String(nextId++).padStart(12, '0')}`
  const task = {
    id: '10000000-0000-4000-8000-000000000001',
    title: 'Daily review',
    description: '',
    categoryId: 'work',
    priority: 'medium',
    status: 'completed',
    createdAt: '2026-12-05T00:00:00.000Z',
    updatedAt: '2026-12-05T00:00:00.000Z',
    completedAt: '2026-12-05T00:00:00.000Z',
    deadline: '2026-12-05',
    subtasks: [{
      id: '20000000-0000-4000-8000-000000000001',
      title: 'Review notes',
      completed: true,
    }],
    recurrence: {
      frequency: 'daily',
      seriesId: '10000000-0000-4000-8000-000000000001',
      occurrenceDate: '2026-12-05',
    },
  }

  const nextTask = createNextRecurringTask(
    task,
    [task],
    '2026-12-05T12:00:00.000Z',
    makeId,
    new Set([task.id, task.subtasks[0].id]),
  )
  const duplicate = createNextRecurringTask(
    task,
    [task, nextTask],
    '2026-12-05T12:00:00.000Z',
    makeId,
    new Set([task.id, task.subtasks[0].id, nextTask.id, nextTask.subtasks[0].id]),
  )

  assert.equal(nextTask.deadline, '2026-12-06')
  assert.equal(nextTask.status, 'todo')
  assert.equal(nextTask.completedAt, null)
  assert.equal(nextTask.subtasks[0].completed, false)
  assert.notEqual(nextTask.subtasks[0].id, task.subtasks[0].id)
  assert.equal(duplicate, null)
})

test('schedules the next occurrence after a late completion instead of creating another overdue task', () => {
  const task = {
    id: '10000000-0000-4000-8000-000000000001',
    title: 'Weekly review',
    deadline: '2026-11-28',
    subtasks: [],
    recurrence: {
      frequency: 'weekly',
      seriesId: '10000000-0000-4000-8000-000000000001',
      occurrenceDate: '2026-11-28',
    },
  }
  const nextTask = createNextRecurringTask(
    task,
    [task],
    '2026-12-05T12:00:00.000Z',
    () => '30000000-0000-4000-8000-000000000001',
    new Set([task.id]),
  )

  assert.equal(nextTask.deadline, '2026-12-12')
})
