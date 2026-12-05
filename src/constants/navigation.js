import {
  BarChart3,
  CalendarDays,
  CheckCheck,
  LayoutDashboard,
  LayoutGrid,
  ListTodo,
  Settings,
  Tags,
  Sun,
} from 'lucide-react'

export const navigationGroups = [
  {
    label: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Dashboard', path: '/', icon: LayoutDashboard },
      { id: 'tasks', label: 'My Tasks', path: '/tasks', icon: ListTodo },
      { id: 'today', label: 'Today', path: '/today', icon: Sun },
      { id: 'upcoming', label: 'Upcoming', path: '/upcoming', icon: CalendarDays },
      { id: 'completed', label: 'Completed', path: '/completed', icon: CheckCheck },
    ],
  },
  {
    label: 'ORGANIZE',
    items: [
      { id: 'categories', label: 'Categories', path: '/categories', icon: Tags },
      { id: 'calendar', label: 'Calendar', path: '/calendar', icon: CalendarDays },
      { id: 'board', label: 'Kanban Board', path: '/board', icon: LayoutGrid },
    ],
  },
  {
    label: 'INSIGHTS',
    items: [
      { id: 'statistics', label: 'Productivity', path: '/statistics', icon: BarChart3 },
      { id: 'settings', label: 'Settings', path: '/settings', icon: Settings },
    ],
  },
]

export const mobilePrimaryNavigation = [
  navigationGroups[0].items[0],
  navigationGroups[0].items[1],
  navigationGroups[0].items[2],
  navigationGroups[1].items[1],
]

export const mobileMoreNavigation = [
  ...navigationGroups[0].items.slice(3),
  ...navigationGroups[1].items.filter((item) => item.id !== 'calendar'),
  ...navigationGroups[2].items,
]

export function normalizePathname(pathname) {
  const normalizedPath = pathname.toLowerCase().replace(/\/+$/, '')
  return normalizedPath || '/'
}
