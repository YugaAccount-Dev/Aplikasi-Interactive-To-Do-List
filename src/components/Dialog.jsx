import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ children, onClose, title, size = 'regular' }) {
  const dialogRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const previousFocusRef = useRef(document.activeElement)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    const previousFocus = previousFocusRef.current
    const closeDialog = (event) => {
      event.preventDefault()
      onCloseRef.current()
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeDialog(event)
    }

    dialog.showModal()
    dialog.addEventListener('cancel', closeDialog)
    dialog.addEventListener('keydown', handleKeyDown)

    return () => {
      dialog.removeEventListener('cancel', closeDialog)
      dialog.removeEventListener('keydown', handleKeyDown)
      if (dialog.open) dialog.close()
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [])

  return (
    <dialog
      aria-labelledby="dialog-title"
      className={`app-dialog app-dialog-${size}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      ref={dialogRef}
    >
      <div className="dialog-panel">
        <header className="dialog-header">
          <div>
            <h2 id="dialog-title">{title}</h2>
          </div>
          <button
            aria-label="Tutup dialog"
            className="icon-button dialog-close"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
