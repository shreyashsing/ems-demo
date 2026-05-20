'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import TopNav from '../components/TopNav'
import DashboardHeader from '../components/DashboardHeader'
import StatsBar from '../components/StatsBar'
import MyTasksOverview from '../components/MyTasksOverview'
import MyProgress from '../components/MyProgress'
import RecentActivity from '../components/RecentActivity'
import UpcomingDeadlines from '../components/UpcomingDeadlines'
import DailyCheckIn from '../components/DailyCheckIn'

type SessionUser = {
  id: string
  name?: string
  role: string
}

export default function EmployeeDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<SessionUser | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('user')
      if (!raw) { router.push('/login'); return }

      const parsed: SessionUser = JSON.parse(raw)
      if (!parsed?.id || !parsed?.role) { router.push('/login'); return }

      if (parsed.role !== 'employee') { router.push('/admin/dashboard'); return }

      setUser(parsed)
    } catch {
      router.push('/login')
    }
  }, [router])

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0d1f1e', color: '#fff', fontFamily: 'monospace' }}>
        Loading...
      </div>
    )
  }

  return (
    <div className="dashboard-shell">
      <div
        className={`sidebar-overlay${sidebarOpen ? ' sidebar-overlay--visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="dashboard-content-wrapper">
          <div className="dashboard-content-card">
            <TopNav onMenuToggle={() => setSidebarOpen(prev => !prev)} />
            <DashboardHeader userName={user.name || 'Employee'} />
            <StatsBar />
          </div>

          {/* Row 1: My Tasks Overview + My Progress */}
          <div className="dashboard-row-tasks">
            <MyTasksOverview />
            <MyProgress />
          </div>

          {/* Row 2: Recent Activity + Upcoming Deadlines + Daily Check-In */}
          <div className="dashboard-row-bottom">
            <RecentActivity />
            <UpcomingDeadlines />
            <DailyCheckIn />
          </div>
        </div>
      </div>
    </div>
  )
}
