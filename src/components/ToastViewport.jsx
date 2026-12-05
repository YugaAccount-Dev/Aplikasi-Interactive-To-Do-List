import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { useToast } from '../hooks/useToast.js'

export default function ToastViewport() {
  const { dismissToast, showToast, toasts } = useToast()

  function runAction(toast) {
    try {
      toast.action.onClick()
      dismissToast(toast.id)
    } catch (error) {
      dismissToast(toast.id)
      showToast(
        error instanceof Error ? error.message : 'Tindakan tidak dapat dipulihkan.',
        { tone: 'error' },
      )
    }
  }

  return (
    <div aria-live="polite" className="toast-viewport">
      {toasts.map((toast) => (
        <div
          className={`app-toast app-toast-${toast.tone}`}
          key={toast.id}
          role={toast.tone === 'error' ? 'alert' : 'status'}
        >
          {toast.tone === 'error'
            ? <AlertCircle aria-hidden="true" className="toast-icon" size={17} />
            : <CheckCircle2 aria-hidden="true" className="toast-icon" size={17} />}
          <span className="toast-message">{toast.message}</span>
          {toast.action && (
            <button className="toast-action" onClick={() => runAction(toast)} type="button">
              {toast.action.label}
            </button>
          )}
          <button
            aria-label="Tutup notifikasi"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            type="button"
          >
            <X aria-hidden="true" size={15} />
          </button>
        </div>
      ))}
    </div>
  )
}
