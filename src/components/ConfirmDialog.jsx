import { AlertTriangle } from 'lucide-react'
import Dialog from './Dialog.jsx'

export default function ConfirmDialog({
  confirmLabel = 'Hapus',
  description,
  onCancel,
  onConfirm,
  title,
}) {
  return (
    <Dialog onClose={onCancel} title={title} size="compact">
      <div className="confirm-content">
        <span className="confirm-icon"><AlertTriangle aria-hidden="true" size={20} /></span>
        <p>{description}</p>
      </div>
      <div className="dialog-actions">
        <button className="secondary-button" onClick={onCancel} type="button">Batal</button>
        <button className="danger-button" onClick={onConfirm} type="button">{confirmLabel}</button>
      </div>
    </Dialog>
  )
}
