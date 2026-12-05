export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatDateKey(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat('id-ID', options).format(parseDateKey(value))
}

export function addCalendarInterval(value, frequency) {
  const [year, month, day] = value.split('-').map(Number)
  let nextYear = year
  let nextMonth = month - 1
  let nextDay = day

  if (frequency === 'daily') {
    const next = new Date(Date.UTC(year, month - 1, day + 1))
    nextYear = next.getUTCFullYear()
    nextMonth = next.getUTCMonth()
    nextDay = next.getUTCDate()
  } else if (frequency === 'weekly') {
    const next = new Date(Date.UTC(year, month - 1, day + 7))
    nextYear = next.getUTCFullYear()
    nextMonth = next.getUTCMonth()
    nextDay = next.getUTCDate()
  } else if (frequency === 'monthly') {
    nextMonth += 1
    if (nextMonth > 11) {
      nextYear += 1
      nextMonth = 0
    }
    const lastDay = new Date(Date.UTC(nextYear, nextMonth + 1, 0)).getUTCDate()
    nextDay = Math.min(day, lastDay)
  } else {
    throw new Error('Frekuensi tugas berulang tidak valid.')
  }

  return `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(nextDay).padStart(2, '0')}`
}
