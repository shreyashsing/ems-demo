'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import TopNav from '../components/TopNav'
import DashboardHeader from '../components/DashboardHeader'
import StatsBar from '../components/StatsBar'
import OperationOverview from '../components/OperationOverview'
import TaskDistribution from '../components/TaskDistribution'
import QuickActions from '../components/QuickActions'
import ProjectsTable from '../components/ProjectsTable'
import SystemFeed from '../components/SystemFeed'
import TopPerformingEmployee from '../components/TopPerformingEmployee'
import WeeklyAttendance from '../components/WeeklyAttendance'
import BottomNav from '../components/BottomNav'

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<{ name?: string; email: string; role: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('user')
      if (!raw) { router.push('/login'); return }

      const parsed = JSON.parse(raw)
      if (!parsed?.id || !parsed?.role) { router.push('/login'); return }

      if (parsed.role !== 'admin') { router.push('/employee/dashboard'); return }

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
      {/* Overlay for mobile sidebar */}
      <div
        className={`sidebar-overlay${sidebarOpen ? ' sidebar-overlay--visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        {/* Main content wrapper with gap/border spacing */}
        <div className="dashboard-content-wrapper">
          <div className="dashboard-content-card">
            {/* Top navigation bar with breadcrumbs */}
            <TopNav onMenuToggle={() => setSidebarOpen(prev => !prev)} />

            {/* Header with welcome message and search */}
            <DashboardHeader userName={user.name || 'Admin'} />

            {/* Stats bar */}
            <StatsBar />
          </div>

          {/* Bottom three sections */}
          <div className="dashboard-sections-row">
            <OperationOverview />
            <TaskDistribution />
            <QuickActions />
          </div>

          {/* Second row */}
          <div className="dashboard-sections-row2">
            <ProjectsTable />
            <SystemFeed />
          </div>

          {/* Third row */}
          <div className="dashboard-sections-row2">
            <TopPerformingEmployee />
            <WeeklyAttendance />
          </div>
        </div>
      </div>

      {/* Fixed bottom tab bar — only visible on mobile via CSS */}
      <BottomNav />
    </div>
  )
}
