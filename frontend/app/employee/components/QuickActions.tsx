'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'

const actions = [
  { label: 'My Tasks',      icon: '✓', num: '01', id: 'my-tasks' },
  { label: 'Log Time',      icon: '+', num: '02', id: 'log-time' },
  { label: 'My Projects',   icon: '□', num: '03', id: 'my-projects' },
  { label: 'View Reports',  icon: '⊡', num: '04', id: 'view-reports' },
]

export default function QuickActions() {
  const router = useRouter()

  const handleAction = useCallback((id: string) => {
    if (id === 'my-tasks')    router.push('/employee/tasks')
    if (id === 'my-projects') router.push('/employee/projects')
    if (id === 'log-time')    router.push('/employee/daily-logs')
  }, [router])

  return (
    <div className="quick-actions-card">
      {/* Staircase - top right */}
      <div className="section-stairs section-stairs--top-right">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="quick-actions-header">
        <span className="quick-actions-title">Quick Actions</span>
      </div>

      <div className="quick-actions-list">
        {actions.map((action) => (
          <button
            key={action.num}
            className="quick-action-item"
            onClick={() => handleAction(action.id)}
          >
            <span className="quick-action-icon">{action.icon}</span>
            <span className="quick-action-label">{action.label}</span>
            <span className="quick-action-num">{action.num}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
