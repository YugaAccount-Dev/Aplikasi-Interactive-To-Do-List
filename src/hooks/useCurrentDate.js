import { useEffect, useState } from 'react'

export function useCurrentDate() {
  const [currentDate, setCurrentDate] = useState(() => new Date())

  useEffect(() => {
    const refreshDate = () => setCurrentDate(new Date())
    const intervalId = window.setInterval(refreshDate, 60_000)
    window.addEventListener('focus', refreshDate)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', refreshDate)
    }
  }, [])

  return currentDate
}
