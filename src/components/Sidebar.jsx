import { Link, NavLink } from 'react-router-dom'
import { Check, CircleHelp } from 'lucide-react'
import { navigationGroups } from '../constants/navigation.js'

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <Link aria-label="Flowday — Dashboard" className="brand" to="/">
        <span className="brand-mark" aria-hidden="true">
          <Check size={19} strokeWidth={3} />
        </span>
        <span className="brand-name">flowday<span>.</span></span>
      </Link>

      <div className="workspace-switcher">
        <span className="workspace-avatar">P</span>
        <span className="workspace-copy">
          <span className="workspace-name">Personal space</span>
          <span className="workspace-plan">Free workspace</span>
        </span>
      </div>

      <nav aria-label="Navigasi utama" className="sidebar-navigation">
        {navigationGroups.map((group) => (
          <section aria-label={group.label} className="nav-group" key={group.label}>
            <h2 className="nav-group-title">{group.label}</h2>
            <div className="nav-items">
              {group.items.map(({ id, label, path, icon: Icon }) => (
                <NavLink
                  className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
                  end={path === '/'}
                  key={id}
                  to={path}
                >
                  <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </section>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <span className="tip-icon"><CircleHelp aria-hidden="true" size={16} /></span>
          <p>Ruang kerja yang tenang untuk hal-hal penting.</p>
        </div>
        <div className="sidebar-footer">
          <span>© Flowday</span>
        </div>
      </div>
    </aside>
  )
}
