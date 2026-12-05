import { DEFAULT_CATEGORIES } from '../constants/taskOptions.js'
import { addCalendarInterval, getLocalDateKey, parseDateKey } from '../utils/date.js'

function getDateOffset(dateKey, offset) {
  const date = parseDateKey(dateKey)
  date.setDate(date.getDate() + offset)
  return getLocalDateKey(date)
}

export function createDemoAppData(now = new Date()) {
  const today = getLocalDateKey(now)
  const yesterday = getDateOffset(today, -1)
  const tomorrow = addCalendarInterval(today, 'daily')
  const laterThisWeek = getDateOffset(today, 3)
  const createdAt = new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString()
  const updatedAt = now.toISOString()
  const taskIds = {
    presentation: '81000000-0000-4000-8000-000000000001',
    visualResearch: '81000000-0000-4000-8000-000000000002',
    wellness: '81000000-0000-4000-8000-000000000003',
    supplies: '81000000-0000-4000-8000-000000000004',
  }

  return {
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    tasks: [
      {
        id: taskIds.presentation,
        title: 'Siapkan presentasi klien',
        description: 'Rapikan alur cerita, studi kasus, dan estimasi timeline proyek.',
        categoryId: 'work',
        priority: 'high',
        status: 'in-progress',
        createdAt,
        updatedAt,
        completedAt: null,
        deadline: today,
        subtasks: [
          {
            id: '82000000-0000-4000-8000-000000000001',
            title: 'Susun agenda presentasi',
            completed: true,
          },
          {
            id: '82000000-0000-4000-8000-000000000002',
            title: 'Siapkan estimasi proyek',
            completed: false,
          },
        ],
        recurrence: {
          frequency: 'weekly',
          seriesId: taskIds.presentation,
          occurrenceDate: today,
        },
      },
      {
        id: taskIds.visualResearch,
        title: 'Riset referensi visual',
        description: 'Kumpulkan contoh layout dashboard untuk sesi review berikutnya.',
        categoryId: 'study',
        priority: 'medium',
        status: 'todo',
        createdAt,
        updatedAt,
        completedAt: null,
        deadline: tomorrow,
        subtasks: [],
        recurrence: null,
      },
      {
        id: taskIds.wellness,
        title: 'Selesaikan sesi olahraga',
        description: 'Contoh tugas selesai untuk memperlihatkan ringkasan progres.',
        categoryId: 'health',
        priority: 'low',
        status: 'completed',
        createdAt,
        updatedAt,
        completedAt: updatedAt,
        deadline: yesterday,
        subtasks: [],
        recurrence: null,
      },
      {
        id: taskIds.supplies,
        title: 'Siapkan kebutuhan workshop',
        description: 'Periksa perlengkapan sebelum sesi bersama tim.',
        categoryId: 'shopping',
        priority: 'medium',
        status: 'todo',
        createdAt,
        updatedAt,
        completedAt: null,
        deadline: laterThisWeek,
        subtasks: [],
        recurrence: null,
      },
    ],
  }
}
