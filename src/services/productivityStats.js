import { getLocalDateKey, parseDateKey } from '../utils/date.js'

export function getProductivityStats(tasks, referenceDate = new Date()) {
  const today = typeof referenceDate === 'string'
    ? referenceDate
    : getLocalDateKey(referenceDate)
  const completedTasks = tasks.filter((task) => task.status === 'completed').length
  const pendingTasks = tasks.filter((task) => task.status === 'todo').length
  const inProgressTasks = tasks.filter((task) => task.status === 'in-progress').length
  const overdueTasks = tasks.filter((task) => (
    task.status !== 'completed' && task.deadline && task.deadline < today
  )).length

  return {
    totalTasks: tasks.length,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    completionRate: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
  }
}

export function getWeeklyCompletionSeries(tasks, referenceDate = new Date()) {
  const todayKey = typeof referenceDate === 'string'
    ? referenceDate
    : getLocalDateKey(referenceDate)
  const today = parseDateKey(todayKey)
  const dates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))
    return date
  })
  const countsByDate = new Map(dates.map((date) => [getLocalDateKey(date), 0]))

  for (const task of tasks) {
    if (task.status !== 'completed' || !task.completedAt) continue
    const completedDate = getLocalDateKey(new Date(task.completedAt))
    if (countsByDate.has(completedDate)) {
      countsByDate.set(completedDate, countsByDate.get(completedDate) + 1)
    }
  }

  return dates.map((date) => {
    const key = getLocalDateKey(date)
    return {
      date: key,
      label: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date),
      completed: countsByDate.get(key),
    }
  })
}
