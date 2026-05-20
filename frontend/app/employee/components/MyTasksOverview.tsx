'use client'

import { useState, useEffect, useCallback } from 'react'

type Tab = 'all' | 'todo' | 'in_progress' | 'done'
type TaskStatus = 'todo' | 'in_progress' | 'done'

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
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo:        'To-Do',
  in_progress: 'In Progress',
  done:        'Completed',
}

const STATUS_COLOR: Record<TaskStatus, string> = {
  todo:        '#f59e0b',
  in_progress: '#3b82f6',
  done:        '#22c55e',
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'all',         label: 'All Tasks'   },
  { id: 'todo',        label: 'To-Do'       },
  { id: 'in_progress', label: 'In-Progress' },
  { id: 'done',        label: 'Completed'   },
]

const ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  todo:        ['in_progress'],
  in_progress: ['done'],
  done:        [],
}

export default function MyTasksOverview() {
  const [activeTab, setActiveTab]   = useState<Tab>('all')
  const [tasks, setTasks]           = useState<BackendTask[]>([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [updating, setUpdating]     = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    setError('')
    try {
      const res = await fetch('/api/tasks/my-tasks', { credentials: 'same-origin' })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(body?.message ?? 'Failed to load tasks')
        return
      }
      setTasks(Array.isArray(body.data) ? body.data : [])
    } catch {
      setError('Unable to reach server.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const handleStatusUpdate = useCallback(async (taskId: string, newStatus: TaskStatus) => {
    setUpdating(taskId)
    try {
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ status: newStatus }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        // Surface error inline without disrupting the list
        setError(body?.message ?? 'Failed to update status')
        setTimeout(() => setError(''), 3000)
        return
      }
      // Optimistically update local state
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t))
    } catch {
      setError('Unable to reach server.')
      setTimeout(() => setError(''), 3000)
    } finally {
      setUpdating(null)
    }
  }, [])

  const filtered = tasks.filter(t => {
    if (activeTab === 'all') return true
    return t.status === activeTab
  })

  return (
    <div className="my-tasks-card">
      <div className="section-stairs section-stairs--bottom-left">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="my-tasks-header">
        <span className="my-tasks-title">My Tasks Overview</span>
        {!loading && (
          <span className="my-tasks-viewall" style={{ fontSize: '0.75rem', color: '#8faaa8' }}>
            {tasks.length} task{tasks.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          style={{ padding: '0.5rem 1rem', color: '#ef4444', fontSize: '0.8rem' }}
        >
          {error}
        </div>
      )}

      <div className="my-tasks-tabs">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`my-tasks-tab${activeTab === tab.id ? ' my-tasks-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="my-tasks-table-wrap">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#8faaa8', fontSize: '0.85rem' }}>
            Loading tasks...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#8faaa8', fontSize: '0.85rem' }}>
            No tasks found.
          </div>
        ) : (
          <table className="my-tasks-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => {
                const nextStatuses = ALLOWED_TRANSITIONS[task.status]
                const isUpdating = updating === task._id

                return (
                  <tr key={task._id}>
                    <td>
                      <span
                        className="my-tasks-row-indicator"
                        style={{ background: STATUS_COLOR[task.status] }}
                      />
                      {task.title}
                    </td>
                    <td>{task.project_id?.name ?? '—'}</td>
                    <td>
                      <span
                        className="my-tasks-priority"
                        style={{
                          color: STATUS_COLOR[task.status],
                          borderBottomColor: STATUS_COLOR[task.status],
                        }}
                      >
                        {STATUS_LABEL[task.status]}
                      </span>
                    </td>
                    <td>
                      {nextStatuses.length > 0 ? (
                        <button
                          className="my-tasks-status-btn"
                          disabled={isUpdating}
                          onClick={() => handleStatusUpdate(task._id, nextStatuses[0])}
                          style={{
                            background: 'transparent',
                            border: `1px solid ${STATUS_COLOR[nextStatuses[0]]}`,
                            color: STATUS_COLOR[nextStatuses[0]],
                            borderRadius: '4px',
                            padding: '2px 8px',
                            fontSize: '0.72rem',
                            cursor: isUpdating ? 'not-allowed' : 'pointer',
                            opacity: isUpdating ? 0.5 : 1,
                            fontFamily: 'inherit',
                          }}
                        >
                          {isUpdating ? '...' : `Mark ${STATUS_LABEL[nextStatuses[0]]}`}
                        </button>
                      ) : (
                        <span style={{ color: '#4dd9c0', fontSize: '0.72rem' }}>✓ Done</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
