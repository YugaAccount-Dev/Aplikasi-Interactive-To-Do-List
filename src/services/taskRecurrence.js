import { addCalendarInterval, getLocalDateKey } from '../utils/date.js'

export const RECURRENCE_FREQUENCIES = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
]

export function getNextRecurrenceDate(recurrence) {
  if (!recurrence
    || !RECURRENCE_FREQUENCIES.some((frequency) => frequency.value === recurrence.frequency)) {
    throw new Error('Frekuensi tugas berulang tidak valid.')
  }
  return addCalendarInterval(
    recurrence.occurrenceDate || getLocalDateKey(),
    recurrence.frequency,
  )
}

export function createNextRecurringTask(task, tasks, timestamp, createId, reservedIds) {
  if (!task.recurrence) return null

  const completionDate = getLocalDateKey(new Date(timestamp))
  const scheduledDate = task.recurrence.occurrenceDate || task.deadline || completionDate
  const nextDate = getNextRecurrenceDate({
    ...task.recurrence,
    occurrenceDate: scheduledDate < completionDate ? completionDate : scheduledDate,
  })
  const alreadyExists = tasks.some((candidate) => (
    candidate.recurrence?.seriesId === task.recurrence.seriesId
    && candidate.recurrence.occurrenceDate === nextDate
  ))
  if (alreadyExists) return null

  const usedIds = new Set([...reservedIds].map((id) => id.toLowerCase()))
  function createUniqueId() {
    const id = createId(usedIds)
    usedIds.add(id.toLowerCase())
    return id
  }

  return {
    ...task,
    id: createUniqueId(),
    subtasks: task.subtasks.map((subtask) => ({
      ...subtask,
      id: createUniqueId(),
      completed: false,
    })),
    status: 'todo',
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: null,
    deadline: nextDate,
    recurrence: { ...task.recurrence, occurrenceDate: nextDate },
  }
}
