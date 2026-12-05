export const PRIORITIES = [
  { value: 'low', label: 'Rendah' },
  { value: 'medium', label: 'Sedang' },
  { value: 'high', label: 'Tinggi' },
]

export const CATEGORY_COLORS = [
  { value: 'violet', label: 'Ungu' },
  { value: 'blue', label: 'Biru' },
  { value: 'green', label: 'Hijau' },
  { value: 'orange', label: 'Oranye' },
  { value: 'pink', label: 'Merah muda' },
  { value: 'teal', label: 'Teal' },
]

export const OTHER_CATEGORY_ID = 'other'

export const DEFAULT_CATEGORIES = [
  { id: 'personal', name: 'Personal', color: 'violet' },
  { id: 'work', name: 'Work', color: 'blue' },
  { id: 'study', name: 'Study', color: 'teal' },
  { id: 'shopping', name: 'Shopping', color: 'orange' },
  { id: 'health', name: 'Health', color: 'green' },
  { id: OTHER_CATEGORY_ID, name: 'Other', color: 'pink' },
]
