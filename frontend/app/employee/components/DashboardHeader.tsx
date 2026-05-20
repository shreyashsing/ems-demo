'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'

const NotificationsPopup = dynamic(() => import('./NotificationsPopup'), { ssr: false })

interface DashboardHeaderProps {
  userName?: string
}

export default function DashboardHeader({ userName = 'Employee' }: DashboardHeaderProps) {
  const [showNotif, setShowNotif] = useState(false)

  return (
    <div className="dashboard-header">
      <div className="dashboard-header-content">
        <div className="dashboard-header-left">
          <h1 className="dashboard-header-title">Welcome back, {userName}</h1>
          <p className="dashboard-header-subtitle">Here's what's happening with your tasks today.</p>
        </div>

        <div className="dashboard-header-right">
          <div className="dashboard-header-search">
            <input
              type="text"
              placeholder="Search any projects, task or team member..."
              className="dashboard-header-search-input"
            />
            <span className="dashboard-header-search-icon">/</span>
          </div>

          <button className="dashboard-header-notification" onClick={() => setShowNotif(prev => !prev)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </button>
        </div>
      </div>

      {showNotif && <NotificationsPopup onClose={() => setShowNotif(false)} />}
    </div>
  )
}
