'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import TopNav from '../components/TopNav'

type TaskStatus = 'todo' | 'in_progress' | 'done'
type Tab = 'all' | TaskStatus

interface PopulatedProject {
  _id: string
  name: string
}

interface BackendTask {
  _id: string
  title: string
  description: string
  status: TaskStatus
  project_id: PopulatedProject | null
  createdAt: string
  updatedAt: string
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To-Do',
  in_progress: 'In Progress',
  done: 'Completed',
}

const STATUS_COLOR: Record<TaskStatus, string> = {
  todo: '#f59e0b',
  in_progress: '#3b82f6',
  done: '#22c55e',
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All Tasks' },
  { id: 'todo', label: 'To-Do' },
  { id: 'in_progress', label: 'In-Progress' },
  { id: 'done', label: 'Completed' },
]

const ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  todo: ['in_progress'],
  in_progress: ['done'],
  done: [],
}

export default function EmployeeTasksPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ id: string; name?: string; role: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [tasks, setTasks] = useState<BackendTask[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [activeTab, setActiveTab] = useState<Tab>('all')
  const [updating, setUpdating] = useState<string | null>(null)
  const [updateError, setUpdateError] = useState('')

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('user')
      if (!raw) { router.push('/login'); return }
      const parsed = JSON.parse(raw)
      if (!parsed?.id || !parsed?.role) { router.push('/login'); return }
      if (parsed.role !== 'employee') { router.push('/admin/dashboard'); return }
      setUser(parsed)
    } catch {
      router.push('/login')
    }
  }, [router])

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    setFetchError('')
    try {
      const res = await fetch('/api/tasks/my-tasks', { credentials: 'same-origin' })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFetchError(body?.message ?? 'Failed to load tasks')
        return
      }
      const items = body.data?.data ?? body.data
      setTasks(Array.isArray(items) ? items : [])
    } catch {
      setFetchError('Unable to reach server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) fetchTasks()
  }, [user, fetchTasks])

  const handleStatusUpdate = useCallback(async (taskId: string, newStatus: TaskStatus) => {
    setUpdating(taskId)
    setUpdateError('')
    try {
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ status: newStatus }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setUpdateError(body?.message ?? 'Failed to update status')
        setTimeout(() => setUpdateError(''), 3500)
        return
      }
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t))
    } catch {
      setUpdateError('Unable to reach server.')
      setTimeout(() => setUpdateError(''), 3500)
    } finally {
      setUpdating(null)
    }
  }, [])

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0d1f1e', color: '#fff', fontFamily: 'monospace' }}>
        Loading...
      </div>
    )
  }

  const filtered = activeTab === 'all' ? tasks : tasks.filter(t => t.status === activeTab)

  const statusCounts: Record<TaskStatus, number> = {
    todo: tasks.filter(t => t.status === 'todo').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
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
          </div>

          {/* Page header */}
          <div className="proj-page-header">
            <div className="proj-page-header-left">
              <h1 className="proj-page-title">MY TASKS</h1>
              <span className="proj-page-subtitle">
                {loading ? '—' : `${tasks.length} assigned`}
              </span>
            </div>
            <button
              className="proj-btn proj-btn--secondary"
              onClick={fetchTasks}
              disabled={loading}
            >
              {loading ? 'LOADING...' : '↻ REFRESH'}
            </button>
          </div>

          {/* Inline update error */}
          {updateError && (
            <div className="proj-banner proj-banner--err" role="alert">{updateError}</div>
          )}

          {/* Status summary cards */}
          {!loading && !fetchError && (
            <div className="tasks-stats-row">
              {(['todo', 'in_progress', 'done'] as TaskStatus[]).map(s => (
                <div
                  key={s}
                  className="tasks-stat-card"
                  style={{ borderTopColor: STATUS_COLOR[s] }}
                  onClick={() => setActiveTab(s)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveTab(s)}
                >
                  <span className="tasks-stat-count" style={{ color: STATUS_COLOR[s] }}>{statusCounts[s]}</span>
                  <span className="tasks-stat-label">{STATUS_LABEL[s].toUpperCase()}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tab bar */}
          <div className="my-tasks-card" style={{ margin: '0 0 16px', background: 'transparent', boxShadow: 'none', padding: 0 }}>
            <div className="my-tasks-tabs" style={{ margin: '0 0 0' }}>
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  className={`my-tasks-tab${activeTab === tab.id ? ' my-tasks-tab--active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                  {tab.id !== 'all' && (
                    <span style={{ marginLeft: '6px', opacity: 0.7, fontSize: '0.7rem' }}>
                      ({statusCounts[tab.id as TaskStatus]})
                    </span>
                  )}
                  {tab.id === 'all' && (
                    <span style={{ marginLeft: '6px', opacity: 0.7, fontSize: '0.7rem' }}>
                      ({tasks.length})
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Task list */}
          <div className="proj-table-card">
            {fetchError ? (
              <div className="proj-state-msg proj-state-msg--err">{fetchError}</div>
            ) : loading ? (
              <div className="proj-state-msg">Loading your tasks...</div>
            ) : filtered.length === 0 ? (
              <div className="proj-state-msg">
                {activeTab === 'all' ? 'No tasks assigned to you yet.' : `No tasks with status "${STATUS_LABEL[activeTab as TaskStatus]}".`}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="proj-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>TASK</th>
                      <th>PROJECT</th>
                      <th>STATUS</th>
                      <th>ASSIGNED</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((task, i) => {
                      const nextStatuses = ALLOWED_TRANSITIONS[task.status]
                      const isUpdating = updating === task._id

                      return (
                        <tr key={task._id}>
                          <td className="proj-table-num">{i + 1}</td>
                          <td className="proj-table-name">
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                              <span
                                className="tasks-filter-dot"
                                style={{ background: STATUS_COLOR[task.status], marginTop: '4px', flexShrink: 0 }}
                              />
                              <div>
                                <div>{task.title}</div>
                                {task.description && (
                                  <div style={{ fontSize: '0.7rem', color: '#8faaa8', marginTop: '2px', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {task.description}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="proj-table-client">{task.project_id?.name ?? '—'}</td>
                          <td>
                            <span
                              className="tasks-status-badge"
                              style={{ color: STATUS_COLOR[task.status], borderColor: STATUS_COLOR[task.status] }}
                            >
                              {STATUS_LABEL[task.status]}
                            </span>
                          </td>
                          <td className="proj-table-date">
                            {new Date(task.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="proj-table-actions">
                            {nextStatuses.length > 0 ? (
                              <button
                                className="proj-action-btn"
                                style={{
                                  border: `1px solid ${STATUS_COLOR[nextStatuses[0]]}`,
                                  color: STATUS_COLOR[nextStatuses[0]],
                                  background: 'transparent',
                                  opacity: isUpdating ? 0.5 : 1,
                                  cursor: isUpdating ? 'not-allowed' : 'pointer',
                                }}
                                disabled={isUpdating}
                                onClick={() => handleStatusUpdate(task._id, nextStatuses[0])}
                              >
                                {isUpdating ? '...' : `→ ${STATUS_LABEL[nextStatuses[0]].toUpperCase()}`}
                              </button>
                            ) : (
                              <span style={{ color: '#22c55e', fontSize: '0.75rem', fontFamily: 'inherit' }}>✓ Completed</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
