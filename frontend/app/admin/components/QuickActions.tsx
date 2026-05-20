'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'

const AddEmployeeModal   = dynamic(() => import('./AddEmployeeModal'),   { ssr: false })
const CreateProjectModal = dynamic(() => import('./CreateProjectModal'), { ssr: false })
const CreateTaskModal    = dynamic(() => import('./CreateTaskModal'),    { ssr: false })

const actions = [
  { label: 'New Projects', icon: '+', num: '01', id: 'new-project'  },
  { label: 'Create Task',  icon: '+', num: '02', id: 'create-task'  },
  { label: 'Add Employee', icon: '+', num: '03', id: 'add-employee' },
  { label: 'View Reports', icon: '⊡', num: '04', id: 'view-reports' },
]

type ActiveModal = 'new-project' | 'create-task' | 'add-employee' | null

export default function QuickActions() {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [successBanner, setSuccessBanner] = useState<string | null>(null)

  const handleAction = useCallback((id: string) => {
    if (id === 'new-project' || id === 'create-task' || id === 'add-employee') {
      setActiveModal(id as ActiveModal)
    }
  }, [])

  const handleClose = useCallback(() => setActiveModal(null), [])

  const showBanner = useCallback((message: string) => {
    setActiveModal(null)
    setSuccessBanner(message)
    setTimeout(() => setSuccessBanner(null), 4000)
  }, [])

  const handleProjectSuccess  = useCallback((name: string) => showBanner(`Project "${name}" created successfully.`), [showBanner])
  const handleTaskSuccess     = useCallback((name: string) => showBanner(`Task "${name}" created successfully.`), [showBanner])
  const handleEmployeeSuccess = useCallback((name: string) => showBanner(`Employee "${name}" created successfully.`), [showBanner])

  return (
    <>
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

        {successBanner && (
          <div className="quick-actions-success" role="status" aria-live="polite">
            {successBanner}
          </div>
        )}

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

      {activeModal === 'new-project' && (
        <CreateProjectModal
          onClose={handleClose}
          onSuccess={handleProjectSuccess}
        />
      )}

      {activeModal === 'create-task' && (
        <CreateTaskModal
          onClose={handleClose}
          onSuccess={handleTaskSuccess}
        />
      )}

      {activeModal === 'add-employee' && (
        <AddEmployeeModal
          onClose={handleClose}
          onSuccess={handleEmployeeSuccess}
        />
      )}
    </>
  )
}
