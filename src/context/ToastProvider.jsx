import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ToastContext } from './ToastContext.js'

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)
  const timers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timerId = timers.current.get(id)
    if (timerId) window.clearTimeout(timerId)
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((message, options = {}) => {
    const id = ++nextId.current
    const toast = {
      id,
      message,
      action: options.action ?? null,
      tone: options.tone ?? 'success',
    }
    setToasts((current) => [...current, toast])
    timers.current.set(id, window.setTimeout(() => dismissToast(id), 6000))
    return id
  }, [dismissToast])

  useEffect(() => () => {
    timers.current.forEach((timerId) => window.clearTimeout(timerId))
    timers.current.clear()
  }, [])

  const value = useMemo(
    () => ({ toasts, showToast, dismissToast }),
    [dismissToast, showToast, toasts],
  )

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}
