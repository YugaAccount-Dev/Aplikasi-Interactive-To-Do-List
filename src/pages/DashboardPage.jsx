import { ArrowRight, CalendarCheck2, CheckCircle2, CirclePlus, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductivityMetrics from '../components/ProductivityMetrics.jsx'
import WeeklyCompletionChart from '../components/WeeklyCompletionChart.jsx'
import { useCurrentDate } from '../hooks/useCurrentDate.js'
import { useTasks } from '../hooks/useTasks.js'

export default function DashboardPage() {
  const today = useCurrentDate()
  const { tasks } = useTasks()

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            {new Intl.DateTimeFormat('id-ID', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(today)}
          </p>
          <h1>Selamat datang kembali<span className="heading-period">.</span></h1>
          <p className="page-subtitle">Satu langkah kecil hari ini tetap membawa kamu lebih dekat.</p>
        </div>
        <Link className="primary-button" to="/tasks">
          <CirclePlus aria-hidden="true" size={17} />
          <span>Buka daftar tugas</span>
          <ArrowRight aria-hidden="true" className="button-arrow" size={15} />
        </Link>
      </div>

      <section aria-label="Persiapan ruang kerja" className="welcome-card">
        <div className="welcome-copy">
          <span className="welcome-kicker"><Sparkles aria-hidden="true" size={14} /> RUANG KERJA KAMU</span>
          <h2>Mulai dari yang paling penting.</h2>
          <p>
            Semua yang kamu butuhkan untuk merencanakan hari, tetap fokus, dan melihat progres
            ada di satu tempat.
          </p>
          <Link className="text-link" to="/tasks">
            Lihat halaman My Tasks <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
        <div aria-hidden="true" className="welcome-illustration">
          <div className="illustration-orbit orbit-one" />
          <div className="illustration-orbit orbit-two" />
          <div className="illustration-sun"><Sparkles size={26} strokeWidth={1.5} /></div>
          <div className="illustration-note note-one"><CheckCircle2 size={15} /><span /></div>
          <div className="illustration-note note-two"><span /><span /></div>
          <div className="illustration-dot dot-one" />
          <div className="illustration-dot dot-two" />
        </div>
      </section>

      <div className="section-heading dashboard-analytics-heading">
        <div>
          <h2>Progres yang tercatat</h2>
          <p>Ringkasan ini dihitung langsung dari tugasmu.</p>
        </div>
        <Link className="text-link" to="/statistics">
          Lihat statistik <ArrowRight aria-hidden="true" size={14} />
        </Link>
      </div>
      <ProductivityMetrics tasks={tasks} />
      <WeeklyCompletionChart tasks={tasks} />

      <div className="section-heading">
        <div>
          <h2>Ruang produktivitas</h2>
          <p>Bagian-bagian penting untuk mengelola pekerjaanmu.</p>
        </div>
        <span className="stage-badge">TAHAP 7 DARI 7</span>
      </div>

      <section aria-label="Halaman aplikasi" className="workspace-grid">
        <Link className="workspace-card tasks-card" to="/tasks">
          <span className="card-icon card-icon-lavender"><CalendarCheck2 aria-hidden="true" size={19} /></span>
          <span className="card-content">
            <span className="card-label">Atur pekerjaan</span>
            <strong>My Tasks</strong>
            <span className="card-description">Semua tugasmu, terorganisir di satu tempat.</span>
          </span>
          <ArrowRight aria-hidden="true" className="card-arrow" size={17} />
        </Link>
        <Link className="workspace-card focus-card" to="/today">
          <span className="card-icon card-icon-peach"><Sparkles aria-hidden="true" size={19} /></span>
          <span className="card-content">
            <span className="card-label">Fokus hari ini</span>
            <strong>Today</strong>
            <span className="card-description">Prioritaskan hal yang perlu dilakukan hari ini.</span>
          </span>
          <ArrowRight aria-hidden="true" className="card-arrow" size={17} />
        </Link>
      </section>

      <section aria-label="Status pengembangan" className="build-note">
        <span className="build-note-mark"><CheckCircle2 aria-hidden="true" size={18} /></span>
        <div>
          <strong>Seluruh halaman utama terhubung ke data lokalmu.</strong>
          <p>Today, Upcoming, Completed, statistik, dan cadangan bekerja tanpa data contoh.</p>
        </div>
        <span className="build-note-step">07 / 07</span>
      </section>
    </div>
  )
}
