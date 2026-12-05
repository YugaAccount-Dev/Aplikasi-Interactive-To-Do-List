import { useEffect, useState } from 'react'
import { Link, useLocation, useOutlet } from 'react-router-dom'
import { LogOut, Moon, Play, Plus, Sun } from 'lucide-react'
import TaskFormDialog from './TaskFormDialog.jsx'
import { navigationGroups, normalizePathname } from '../constants/navigation.js'
import { useTasks } from '../hooks/useTasks.js'
import { useCurrentDate } from '../hooks/useCurrentDate.js'
import { useTheme } from '../hooks/useTheme.js'
import { useToast } from '../hooks/useToast.js'
import MobileNavigation from './MobileNavigation.jsx'
import Sidebar from './Sidebar.jsx'
import StorageAlert from './StorageAlert.jsx'
import ToastViewport from './ToastViewport.jsx'

function getCurrentPage(pathname) {
  const currentPath = normalizePathname(pathname)
  return navigationGroups.flatMap((group) => group.items)
    .find((item) => normalizePathname(item.path) === currentPath)
}

export default function AppShell() {
  const { pathname } = useLocation()
  const outlet = useOutlet()
  const { theme, toggleTheme } = useTheme()
  const today = useCurrentDate()
  const { addTask, categories, demoMode, isReadOnly, switchDataMode } = useTasks()
  const { showToast } = useToast()
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const currentPage = getCurrentPage(pathname)
  const PageIcon = currentPage?.icon

  useEffect(() => {
    function handleShortcuts(event) {
      const target = event.target
      const isEditing = target instanceof HTMLElement
        && (target.isContentEditable || target.matches('input, textarea, select, [role="textbox"]'))

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!isReadOnly && !document.querySelector('dialog[open]')) setQuickAddOpen(true)
        return
      }

      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isEditing) {
        const searchField = document.querySelector('[data-task-search]')
        if (searchField instanceof HTMLInputElement) {
          event.preventDefault()
          searchField.focus()
        }
      }
    }

    window.addEventListener('keydown', handleShortcuts)
    return () => window.removeEventListener('keydown', handleShortcuts)
  }, [isReadOnly])

  function saveQuickTask(values) {
    addTask(values)
    showToast('Tugas baru ditambahkan.')
  }

  function toggleDemoMode() {
    try {
      switchDataMode(demoMode ? 'live' : 'demo')
      showToast(demoMode
        ? 'Kembali ke data utama.'
        : 'Mode demo aktif. Data utama tetap terpisah.')
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Mode demo tidak dapat diubah.',
        { tone: 'error' },
      )
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
      <Sidebar />
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-title">
            {PageIcon && <PageIcon aria-hidden="true" className="mobile-page-icon" size={18} />}
            <span>{currentPage?.label ?? 'Dashboard'}</span>
          </div>
          <div className="topbar-actions">
            <button
              aria-label={demoMode ? 'Keluar dari mode demo' : 'Aktifkan mode demo'}
              className={`topbar-demo-toggle${demoMode ? ' is-active' : ''}`}
              onClick={toggleDemoMode}
              title={demoMode ? 'Kembali ke data utama' : 'Lihat demo dengan data contoh'}
              type="button"
            >
              {demoMode
                ? <LogOut aria-hidden="true" size={15} />
                : <Play aria-hidden="true" size={15} />}
              <span>{demoMode ? 'Keluar demo' : 'Demo'}</span>
            </button>
            <button
              aria-label="Tambah tugas cepat"
              className="topbar-quick-add"
              disabled={isReadOnly}
              onClick={() => setQuickAddOpen(true)}
              title="Tambah tugas cepat (Ctrl/Cmd+K)"
              type="button"
            >
              <Plus aria-hidden="true" size={16} />
              <span>Tambah cepat</span>
            </button>
            <span className="topbar-date">
              {new Intl.DateTimeFormat('id-ID', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              }).format(today)}
            </span>
            <span className="topbar-divider" />
            <button
              aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Mode gelap' : 'Mode terang'}
              type="button"
            >
              {theme === 'light'
                ? <Moon aria-hidden="true" size={18} />
                : <Sun aria-hidden="true" size={18} />}
            </button>
            <span aria-label="Profil pengguna" className="profile-avatar" title="Profil pengguna">
              A
            </span>
          </div>
        </header>
        {demoMode && (
          <div className="demo-mode-banner" role="status">
            <strong>Mode demo aktif.</strong>
            <span>Perubahan hanya disimpan pada data contoh; data utama tidak berubah.</span>
            <Link to="/settings">Pengaturan demo</Link>
          </div>
        )}
        <StorageAlert />
        <main className="page-content" id="main-content" key={pathname} tabIndex={-1}>
          {outlet}
        </main>
      </div>
      <MobileNavigation />
      <ToastViewport />
      {quickAddOpen && (
        <TaskFormDialog
          categories={categories}
          key="quick-add-task"
          onClose={() => setQuickAddOpen(false)}
          onSave={saveQuickTask}
        />
      )}
    </div>
  )
}
