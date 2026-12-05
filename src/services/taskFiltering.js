import { getLocalDateKey } from '../utils/date.js'

export const DEFAULT_TASK_FILTERS = {
  search: '',
  status: 'all',
  priority: 'all',
  categoryId: 'all',
  deadline: 'all',
  sort: 'newest',
}

const priorityRank = { high: 3, medium: 2, low: 1 }

export function hasActiveTaskFilters(filters) {
  return filters.search.trim() !== ''
    || filters.status !== 'all'
    || filters.priority !== 'all'
    || filters.categoryId !== 'all'
    || filters.deadline !== 'all'
    || filters.sort !== 'newest'
}

export function filterAndSortTasks(tasks, filters, today = getLocalDateKey()) {
  const query = filters.search.trim().toLocaleLowerCase('id-ID')
  const filteredTasks = tasks.filter((task) => {
    if (query && !`${task.title} ${task.description}`.toLocaleLowerCase('id-ID').includes(query)) {
      return false
    }
    if (filters.status !== 'all' && task.status !== filters.status) return false
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false
    if (filters.categoryId !== 'all' && task.categoryId !== filters.categoryId) return false

    switch (filters.deadline) {
      case 'overdue':
        return task.status !== 'completed' && task.deadline !== '' && task.deadline < today
      case 'today':
        return task.deadline === today
      case 'upcoming':
        return task.deadline > today
      case 'no-deadline':
        return task.deadline === ''
      default:
        return true
    }
  })

  return filteredTasks.sort((left, right) => {
    switch (filters.sort) {
      case 'oldest':
        return left.createdAt.localeCompare(right.createdAt)
      case 'deadline':
        if (!left.deadline) return right.deadline ? 1 : 0
        if (!right.deadline) return -1
        return left.deadline.localeCompare(right.deadline)
      case 'priority':
        return priorityRank[right.priority] - priorityRank[left.priority]
      case 'name':
        return left.title.localeCompare(right.title, 'id-ID')
      default:
        return right.createdAt.localeCompare(left.createdAt)
    }
  })
}
