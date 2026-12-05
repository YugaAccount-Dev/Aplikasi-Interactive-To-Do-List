import test from 'node:test'
import assert from 'node:assert/strict'
import { getTaskCollectionSections } from '../src/services/taskCollections.js'

function localTimestamp(year, month, day, hour = 12) {
  return new Date(year, month - 1, day, hour).toISOString()
}

test('groups overdue, due-today, and completed-today tasks separately', () => {
  const tasks = [
    { id: 'late', status: 'todo', deadline: '2026-12-04' },
    { id: 'today', status: 'in-progress', deadline: '2026-12-05' },
    { id: 'done-today', status: 'completed', deadline: '', completedAt: localTimestamp(2026, 12, 5) },
    { id: 'future', status: 'todo', deadline: '2026-12-06' },
    { id: 'done-before', status: 'completed', deadline: '', completedAt: localTimestamp(2026, 12, 4) },
  ]

  const sections = getTaskCollectionSections(tasks, 'today', '2026-12-05')
  assert.deepEqual(sections.map((section) => [section.id, section.tasks.map((task) => task.id)]), [
    ['overdue', ['late']],
    ['today', ['today']],
    ['completed-today', ['done-today']],
  ])
})

test('sorts upcoming deadlines and excludes completed or undated work', () => {
  const tasks = [
    { id: 'later', status: 'todo', deadline: '2026-12-10' },
    { id: 'soon', status: 'in-progress', deadline: '2026-12-06' },
    { id: 'done', status: 'completed', deadline: '2026-12-06' },
    { id: 'no-date', status: 'todo', deadline: '' },
  ]

  const sections = getTaskCollectionSections(tasks, 'upcoming', '2026-12-05')
  assert.deepEqual(sections[0].tasks.map((task) => task.id), ['soon', 'later'])
  assert.deepEqual(getTaskCollectionSections([], 'upcoming', '2026-12-05'), [])
})

test('shows completed history newest first and provides an empty state when clear', () => {
  const tasks = [
    { id: 'older', status: 'completed', completedAt: '2026-12-03T12:00:00.000Z' },
    { id: 'newer', status: 'completed', completedAt: '2026-12-05T12:00:00.000Z' },
    { id: 'active', status: 'todo', completedAt: null },
  ]

  const sections = getTaskCollectionSections(tasks, 'completed', '2026-12-05')
  assert.deepEqual(sections[0].tasks.map((task) => task.id), ['newer', 'older'])
  assert.deepEqual(getTaskCollectionSections([], 'completed', '2026-12-05'), [])
})
