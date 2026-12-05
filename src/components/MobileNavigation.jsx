import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { MoreHorizontal, X } from 'lucide-react'
import {
  mobileMoreNavigation,
  mobilePrimaryNavigation,
  normalizePathname,
} from '../constants/navigation.js'

export default function MobileNavigation() {
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const { pathname } = useLocation()
  const moreButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const currentPath = normalizePathname(pathname)
  const isMorePageActive = mobileMoreNavigation
    .some((item) => normalizePathname(item.path) === currentPath)

  useEffect(() => {
    if (!isMoreOpen) return undefined

    closeButtonRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMenu()
        return
      }

      if (event.key === 'Tab') {
        const focusableElements = event.currentTarget
          .querySelectorAll('a[href], button:not([disabled])')
        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMoreOpen])

  function closeMenu() {
    setIsMoreOpen(false)
    moreButtonRef.current?.focus()
  }

  return (
    <>
      {isMoreOpen && (
        <div className="mobile-menu-backdrop" onClick={closeMenu}>
          <section
            aria-labelledby="mobile-menu-title"
            aria-modal="true"
            className="mobile-more-menu"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="mobile-more-heading">
              <span id="mobile-menu-title">Menu lainnya</span>
              <button
                aria-label="Tutup menu"
                className="icon-button mobile-menu-close"
                onClick={closeMenu}
                ref={closeButtonRef}
                type="button"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <nav aria-label="Navigasi lainnya" className="mobile-more-links">
              {mobileMoreNavigation.map(({ id, label, path, icon: Icon }) => (
                <NavLink
                  className={({ isActive }) => `mobile-more-link${isActive ? ' is-active' : ''}`}
                  key={id}
                  onClick={() => setIsMoreOpen(false)}
                  to={path}
                >
                  <Icon aria-hidden="true" size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </section>
        </div>
      )}
      <nav aria-label="Navigasi mobile" className="mobile-navigation">
        {mobilePrimaryNavigation.map(({ id, label, path, icon: Icon }) => (
          <NavLink
            className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}
            end={path === '/'}
            key={id}
            to={path}
          >
            <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button
          aria-expanded={isMoreOpen}
          className={`mobile-nav-link${isMoreOpen || isMorePageActive ? ' is-active' : ''}`}
          onClick={() => setIsMoreOpen((open) => !open)}
          ref={moreButtonRef}
          type="button"
        >
          <MoreHorizontal aria-hidden="true" size={19} strokeWidth={1.8} />
          <span>Lainnya</span>
        </button>
      </nav>
    </>
  )
}
