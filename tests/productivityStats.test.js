import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getProductivityStats,
  getWeeklyCompletionSeries,
} from '../src/services/productivityStats.js'

function localTimestamp(year, month, day, hour = 12) {
  return new Date(year, month - 1, day, hour).toISOString()
}

test('calculates task totals, overdue work, and completion rate from saved task state', () => {
  const tasks = [
    { status: 'completed', deadline: '2026-12-01' },
    { status: 'todo', deadline: '2026-12-04' },
    { status: 'in-progress', deadline: '2026-12-05' },
    { status: 'todo', deadline: '' },
  ]

  assert.deepEqual(getProductivityStats(tasks, '2026-12-05'), {
    totalTasks: 4,
    completedTasks: 1,
    pendingTasks: 2,
    inProgressTasks: 1,
    overdueTasks: 1,
    completionRate: 25,
  })
  assert.equal(getProductivityStats([], '2026-12-05').completionRate, 0)
})

test('groups completions across the last seven local calendar dates', () => {
  const tasks = [
    { status: 'completed', completedAt: localTimestamp(2026, 11, 29) },
    { status: 'completed', completedAt: localTimestamp(2026, 11, 29, 15) },
    { status: 'completed', completedAt: localTimestamp(2026, 12, 5) },
    { status: 'todo', completedAt: null },
    { status: 'completed', completedAt: localTimestamp(2026, 11, 28) },
  ]
  const series = getWeeklyCompletionSeries(tasks, '2026-12-05')

  assert.equal(series.length, 7)
  assert.deepEqual(series.map(({ date, completed }) => [date, completed]), [
    ['2026-11-29', 2],
    ['2026-11-30', 0],
    ['2026-12-01', 0],
    ['2026-12-02', 0],
    ['2026-12-03', 0],
    ['2026-12-04', 0],
    ['2026-12-05', 1],
  ])
})
