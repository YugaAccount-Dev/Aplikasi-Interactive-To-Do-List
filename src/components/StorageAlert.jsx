import { useState } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { useTasks } from '../hooks/useTasks.js'
import ConfirmDialog from './ConfirmDialog.jsx'

export default function StorageAlert() {
  const {
    resetStorage,
    retryStorage,
    storageError,
    storageStatus,
  } = useTasks()
  const [confirmReset, setConfirmReset] = useState(false)

  if (storageStatus === 'ready' || storageStatus === 'saved') return null

  const needsRecovery = storageStatus === 'recovery-required'

  function confirmResetStorage() {
    if (resetStorage()) setConfirmReset(false)
  }

  return (
    <>
      <section aria-label="Status penyimpanan lokal" className={`storage-alert storage-alert-${storageStatus}`} role="alert">
        <AlertTriangle aria-hidden="true" className="storage-alert-icon" size={18} />
        <div className="storage-alert-copy">
          <strong>{needsRecovery ? 'Data lokal perlu dipulihkan' : 'Penyimpanan lokal bermasalah'}</strong>
          <p>{storageError}</p>
          {needsRecovery && <p>Perubahan dinonaktifkan agar data lama tidak tertimpa.</p>}
        </div>
        {needsRecovery ? (
          <button className="danger-button" onClick={() => setConfirmReset(true)} type="button">
            Reset data lokal
          </button>
        ) : (
          <button className="secondary-button" onClick={retryStorage} type="button">
            <RefreshCw aria-hidden="true" size={14} />
            Coba lagi
          </button>
        )}
      </section>
      {confirmReset && (
        <ConfirmDialog
          confirmLabel="Reset data"
          description="Data lokal yang tidak dapat dibaca akan dihapus dan diganti dengan workspace kosong. Data asli yang rusak tidak dapat dipulihkan setelah tindakan ini."
          onCancel={() => setConfirmReset(false)}
          onConfirm={confirmResetStorage}
          title="Reset penyimpanan lokal?"
        />
      )}
    </>
  )
}
