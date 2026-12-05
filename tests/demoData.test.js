import test from 'node:test'
import assert from 'node:assert/strict'
import { validateAppData } from '../src/services/appStorage.js'
import { createDemoAppData } from '../src/services/demoData.js'
import { getLocalDateKey } from '../src/utils/date.js'

test('builds a realistic, valid demo dataset with date-relative sample tasks', () => {
  const now = new Date(2026, 11, 5, 12)
  const data = createDemoAppData(now)
  const today = getLocalDateKey(now)
  const completedTasks = data.tasks.filter((task) => task.status === 'completed')
  const recurringTasks = data.tasks.filter((task) => task.recurrence)

  assert.equal(validateAppData(data).valid, true)
  assert.equal(data.tasks.length, 4)
  assert.equal(data.tasks.find((task) => task.title === 'Siapkan presentasi klien').deadline, today)
  assert.equal(completedTasks.length, 1)
  assert.equal(recurringTasks.length, 1)
  assert.equal(recurringTasks[0].subtasks.length, 2)
})
