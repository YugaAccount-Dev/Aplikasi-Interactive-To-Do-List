import { getLocalDateKey } from '../utils/date.js'

export function getTaskCollectionSections(tasks, mode, today) {
  if (mode === 'today') {
    return [
      {
        id: 'overdue',
        label: 'Terlambat',
        tasks: tasks.filter((task) => (
          task.status !== 'completed' && task.deadline && task.deadline < today
        )),
      },
      {
        id: 'today',
        label: 'Deadline hari ini',
        tasks: tasks.filter((task) => task.status !== 'completed' && task.deadline === today),
      },
      {
        id: 'completed-today',
        label: 'Selesai hari ini',
        tasks: tasks.filter((task) => (
          task.status === 'completed'
          && task.completedAt
          && getLocalDateKey(new Date(task.completedAt)) === today
        )),
      },
    ].filter((section) => section.tasks.length > 0)
  }

  if (mode === 'upcoming') {
    const upcomingTasks = tasks
      .filter((task) => task.status !== 'completed' && task.deadline > today)
      .sort((left, right) => left.deadline.localeCompare(right.deadline))
    return upcomingTasks.length
      ? [{ id: 'upcoming', label: 'Deadline mendatang', tasks: upcomingTasks }]
      : []
  }

  const completedTasks = tasks
    .filter((task) => task.status === 'completed')
    .sort((left, right) => right.completedAt.localeCompare(left.completedAt))
  return completedTasks.length
    ? [{ id: 'completed', label: 'Tugas selesai', tasks: completedTasks }]
    : []
}
