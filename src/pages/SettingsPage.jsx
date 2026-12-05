import { useRef, useState } from 'react'
import { AlertTriangle, Download, FileUp, Keyboard, PlayCircle, ShieldCheck } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Dialog from '../components/Dialog.jsx'
import { useTasks } from '../hooks/useTasks.js'
import { useToast } from '../hooks/useToast.js'
import { parseImportedData, serializeAppData } from '../services/dataTransfer.js'
import { getLocalDateKey } from '../utils/date.js'

export default function SettingsPage() {
  const {
    categories,
    demoMode,
    importAppData,
    isReadOnly,
    resetDemoData,
    storageStatus,
    switchDataMode,
    tasks,
  } = useTasks()
  const { showToast } = useToast()
  const fileInputRef = useRef(null)
  const [pendingImport, setPendingImport] = useState(null)
  const [importMode, setImportMode] = useState('replace')
  const [importError, setImportError] = useState('')
  const [resetDemoConfirm, setResetDemoConfirm] = useState(false)

  function exportBackup() {
    try {
      const contents = serializeAppData({ tasks, categories })
      const file = new Blob([contents], { type: 'application/json' })
      const url = URL.createObjectURL(file)
      const link = document.createElement('a')
      link.href = url
      link.download = `flowday-${demoMode ? 'demo-' : ''}backup-${getLocalDateKey()}.json`
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      showToast('Cadangan JSON berhasil diunduh.')
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Data tidak dapat diekspor.',
        { tone: 'error' },
      )
    }
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const importedData = parseImportedData(await file.text())
      setPendingImport(importedData)
      setImportMode('replace')
      setImportError('')
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'File tidak dapat diimpor.')
    }
  }

  function confirmImport() {
    try {
      const result = importAppData(pendingImport, importMode)
      showToast(
        `Impor selesai: ${result.addedTasks} tugas ditambahkan, ${result.skippedTasks} dilewati.`,
      )
      setPendingImport(null)
      setImportError('')
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Data tidak dapat diimpor.')
      setPendingImport(null)
    }
  }

  function changeDemoMode() {
    try {
      switchDataMode(demoMode ? 'live' : 'demo')
      showToast(demoMode
        ? 'Mode demo ditutup. Data utama dipulihkan.'
        : 'Mode demo siap digunakan dengan data contoh.')
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Mode demo tidak dapat diubah.',
        { tone: 'error' },
      )
    }
  }

  function confirmDemoReset() {
    try {
      resetDemoData()
      showToast('Data demo dikembalikan ke contoh awal.')
      setResetDemoConfirm(false)
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Data demo tidak dapat direset.',
        { tone: 'error' },
      )
    }
  }

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PREFERENSI · DATA WORKSPACE</p>
          <h1>Settings<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Atur cadangan dan pahami cara data lokalmu disimpan.</p>
        </div>
      </div>

      <section aria-labelledby="demo-settings-title" className="settings-card demo-settings-card">
        <div className="settings-card-icon settings-icon-violet">
          <PlayCircle aria-hidden="true" size={20} />
        </div>
        <div className="settings-card-content">
          <h2 id="demo-settings-title">Mode demo untuk calon klien</h2>
          <p>
            {demoMode
              ? 'Mode demo aktif. Tugas dan kategori contoh disimpan terpisah dari data utama; perubahan di demo tidak akan mengubah data asli.'
              : 'Tampilkan workspace dengan tugas contoh yang bisa dicoba. Data demo disimpan terpisah dan tidak mengganti atau mengedit data utama.'}
          </p>
          <div className="settings-actions">
            <button
              className={demoMode ? 'secondary-button' : 'primary-button'}
              onClick={changeDemoMode}
              type="button"
            >
              {demoMode ? 'Keluar dari mode demo' : 'Aktifkan mode demo'}
            </button>
            <button
              className="danger-button"
              disabled={!demoMode}
              onClick={() => setResetDemoConfirm(true)}
              type="button"
            >
              Reset data demo
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="local-data-title" className="settings-card local-data-card">
        <div className="settings-card-icon settings-icon-violet">
          <ShieldCheck aria-hidden="true" size={20} />
        </div>
        <div className="settings-card-content">
          <h2 id="local-data-title">{demoMode ? 'Data demo tersimpan terpisah' : 'Data tersimpan di perangkat ini'}</h2>
          <p>
            {demoMode
              ? 'Mode demo menggunakan penyimpanan flowday-demo-data. Data utama flowday-data tetap aman dan akan dimuat kembali saat kamu keluar dari demo.'
              : 'Tugas dan kategori disimpan di LocalStorage browser ini. Data tidak tersinkron ke perangkat atau browser lain; unduh cadangan JSON agar dapat memindahkannya.'}
          </p>
          <div className="settings-data-count">
            <span>{tasks.length} tugas</span>
            <span aria-hidden="true">·</span>
            <span>{categories.length} kategori</span>
          </div>
        </div>
      </section>

      <div className="settings-grid">
        <section aria-labelledby="backup-title" className="settings-card">
          <div className="settings-card-icon settings-icon-green">
            <Download aria-hidden="true" size={19} />
          </div>
          <div className="settings-card-content">
            <h2 id="backup-title">Cadangan data</h2>
            <p>Ekspor seluruh tugas dan kategori atau pulihkan data dari file JSON Flowday.</p>
            <div className="settings-actions">
              <button
                className="primary-button"
                disabled={isReadOnly}
                onClick={exportBackup}
                type="button"
              >
                <Download aria-hidden="true" size={15} />
                Ekspor JSON
              </button>
              <button
                className="secondary-button"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                <FileUp aria-hidden="true" size={15} />
                Impor JSON
              </button>
              <input
                accept="application/json,.json"
                className="visually-hidden"
                onChange={handleFileChange}
                ref={fileInputRef}
                type="file"
              />
            </div>
            {isReadOnly && (
              <p className="settings-inline-alert" role="status">
                Ekspor dinonaktifkan karena status penyimpanan adalah {storageStatus}. Impor dengan
                mode ganti dapat memulihkan data.
              </p>
            )}
            {importError && <p className="form-alert settings-import-error" role="alert">{importError}</p>}
          </div>
        </section>

        <section aria-labelledby="shortcuts-title" className="settings-card">
          <div className="settings-card-icon settings-icon-peach">
            <Keyboard aria-hidden="true" size={19} />
          </div>
          <div className="settings-card-content">
            <h2 id="shortcuts-title">Pintasan keyboard</h2>
            <p>Buka tugas baru tanpa meninggalkan halaman yang sedang kamu gunakan.</p>
            <ul className="shortcut-list">
              <li><kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd><span>Tambah tugas cepat</span></li>
              <li><kbd>Esc</kbd><span>Tutup dialog yang sedang terbuka</span></li>
              <li><kbd>/</kbd><span>Fokus pencarian di My Tasks</span></li>
            </ul>
          </div>
        </section>
      </div>

      <section aria-label="Preferensi tampilan" className="settings-hint">
        <AlertTriangle aria-hidden="true" size={17} />
        <p>Mode terang dan gelap dapat diubah kapan saja melalui tombol tema di bilah atas.</p>
      </section>

      {pendingImport && (
        <Dialog
          onClose={() => setPendingImport(null)}
          title="Konfirmasi impor data"
          size="regular"
        >
          <div className="import-confirm-content">
            <p>
              File berisi {pendingImport.tasks.length} tugas dan {pendingImport.categories.length}
              {' '}kategori. Pilih cara menerapkannya ke data {demoMode ? 'demo' : 'utama'}:
            </p>
            <label className="import-mode-option">
              <input
                checked={importMode === 'replace'}
                name="import-mode"
                onChange={() => setImportMode('replace')}
                type="radio"
                value="replace"
              />
              <span>
                <strong>Ganti data saat ini</strong>
                <small>Semua tugas dan kategori pada data {demoMode ? 'demo' : 'utama'} akan diganti.</small>
              </span>
            </label>
            <label className={`import-mode-option${isReadOnly ? ' is-disabled' : ''}`}>
              <input
                checked={importMode === 'merge'}
                disabled={isReadOnly}
                name="import-mode"
                onChange={() => setImportMode('merge')}
                type="radio"
                value="merge"
              />
              <span>
                <strong>Gabungkan dengan data saat ini</strong>
                <small>
                  Data yang ada dipertahankan; ID, kategori bernama sama, dan occurrence berulang
                  duplikat ditangani otomatis.
                </small>
              </span>
            </label>
          </div>
          <div className="dialog-actions">
            <button className="secondary-button" onClick={() => setPendingImport(null)} type="button">
              Batal
            </button>
            <button className="primary-button" onClick={confirmImport} type="button">
              {importMode === 'replace' ? 'Ganti dan impor' : 'Gabungkan dan impor'}
            </button>
          </div>
        </Dialog>
      )}
      {resetDemoConfirm && (
        <ConfirmDialog
          confirmLabel="Reset data demo"
          description="Data demo yang sudah diubah akan diganti dengan contoh awal. Data utama tidak akan disentuh."
          onCancel={() => setResetDemoConfirm(false)}
          onConfirm={confirmDemoReset}
          title="Reset data demo?"
        />
      )}
    </div>
  )
}
