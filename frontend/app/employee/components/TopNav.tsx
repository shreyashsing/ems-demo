'use client'

import { useRouter } from 'next/navigation'

interface TopNavProps {
  onMenuToggle?: () => void
  notificationCount?: number
}

export default function TopNav({ onMenuToggle, notificationCount = 3 }: TopNavProps) {
  const router = useRouter()

  return (
    <>
      {/* ── Desktop nav (hidden on mobile) ── */}
      <div className="top-nav top-nav--desktop">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button className="top-nav-hamburger" onClick={onMenuToggle} aria-label="Toggle menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div className="top-nav-breadcrumb">
            <span className="top-nav-breadcrumb-item">Taskflow</span>
            <span className="top-nav-breadcrumb-separator">/</span>
            <span className="top-nav-breadcrumb-item">EmployeePanel</span>
            <span className="top-nav-breadcrumb-separator">/</span>
            <span className="top-nav-breadcrumb-item top-nav-breadcrumb-item--active">Dashflow</span>
          </div>
        </div>
        <button className="top-nav-back" onClick={() => router.back()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Go Back
        </button>
      </div>

      {/* ── Mobile header (hidden on desktop) ── */}
      <div className="mobile-header">
        <button className="mobile-header-hamburger" onClick={onMenuToggle} aria-label="Toggle menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="mobile-header-logo">
          <span className="mobile-header-logo-main">TASK<br/>FLOW</span>
          <span className="mobile-header-logo-sub">// Employee Panel</span>
        </div>

        <button className="mobile-header-bell" aria-label="Notifications">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {notificationCount > 0 && (
            <span className="mobile-header-badge">{notificationCount}</span>
          )}
        </button>
      </div>
    </>
  )
}
