'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { sanitizeInput, validateRequired, validateLength } from '@/utils/safe-render'

interface Props {
  onClose: () => void
  onSuccess: (taskTitle: string) => void
}

interface DropdownItem {
  _id: string
  name: string
}

interface FormErrors {
  title?: string
  assigned_to?: string
  project_id?: string
}

const STATUS_OPTIONS = [
  { value: 'todo',        label: 'To Do'       },
  { value: 'in_progress', label: 'In Progress'  },
  { value: 'done',        label: 'Done'         },
] as const

type TaskStatus = typeof STATUS_OPTIONS[number]['value']

export default function CreateTaskModal({ onClose, onSuccess }: Props) {
  const [title, setTitle]           = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus]         = useState<TaskStatus>('todo')
  const [assignedTo, setAssignedTo] = useState('')
  const [projectId, setProjectId]   = useState('')

  const [employees, setEmployees]   = useState<DropdownItem[]>([])
  const [projects, setProjects]     = useState<DropdownItem[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [fetchError, setFetchError] = useState('')

  const [errors, setErrors]         = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading]       = useState(false)

  const firstInputRef = useRef<HTMLInputElement>(null)

  // Lock body scroll and autofocus on mount
  useEffect(() => {
    firstInputRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Fetch employees and projects in parallel on mount
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [empRes, projRes] = await Promise.all([
          fetch('/api/users', { credentials: 'same-origin' }),
          fetch('/api/projects', { credentials: 'same-origin' }),
        ])

        if (!empRes.ok || !projRes.ok) {
          if (!cancelled) setFetchError('Failed to load form data. Please close and try again.')
          return
        }

        const [empBody, projBody] = await Promise.all([empRes.json(), projRes.json()])

        if (!cancelled) {
          setEmployees(
            Array.isArray(empBody.data)
              ? empBody.data.map((u: { _id?: string; id?: string; name: string }) => ({
                  _id: u._id ?? u.id ?? '',
                  name: u.name,
                }))
              : []
          )
          setProjects(
            Array.isArray(projBody.data)
              ? projBody.data.map((p: { _id?: string; id?: string; name: string }) => ({
                  _id: p._id ?? p.id ?? '',
                  name: p.name,
                }))
              : []
          )
        }
      } catch {
        if (!cancelled) setFetchError('Unable to reach server. Please try again.')
      } finally {
        if (!cancelled) setLoadingData(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  function validate(): boolean {
    const next: FormErrors = {}
    const cleanTitle = sanitizeInput(title)

    if (!validateRequired(cleanTitle)) {
      next.title = 'Task title is required'
    } else if (!validateLength(cleanTitle, 2, 200)) {
      next.title = 'Title must be 2–200 characters'
    }

    if (!assignedTo) {
      next.assigned_to = 'Please select an employee'
    }

    if (!projectId) {
      next.project_id = 'Please select a project'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')

    if (!validate()) return

    setLoading(true)
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          title: sanitizeInput(title),
          description: sanitizeInput(description),
          status,
          assigned_to: assignedTo,
          project_id: projectId,
        }),
      })

      const body = await res.json().catch(() => ({}))

      if (!res.ok) {
        setSubmitError(body?.message ?? 'Failed to create task')
        return
      }

      onSuccess(sanitizeInput(title))
    } catch {
      setSubmitError('Unable to reach server. Please try again.')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, status, assignedTo, projectId, onSuccess])

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal-panel">
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header-left">
            <span className="modal-num">02</span>
            <h2 id="modal-title" className="modal-title">CREATE TASK</h2>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
            disabled={loading}
          >
            ✕
          </button>
        </div>

        {fetchError ? (
          <div className="modal-submit-error" role="alert" style={{ margin: '1rem' }}>
            {fetchError}
          </div>
        ) : loadingData ? (
          <div className="modal-loading" style={{ padding: '2rem', textAlign: 'center', color: '#8faaa8' }}>
            Loading...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form" noValidate>
            {/* Title */}
            <div className="modal-field">
              <label className="modal-label" htmlFor="task-title">TASK TITLE</label>
              <input
                ref={firstInputRef}
                id="task-title"
                type="text"
                className={`modal-input${errors.title ? ' modal-input--error' : ''}`}
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrors(p => ({ ...p, title: undefined })) }}
                placeholder="e.g. Design homepage wireframes"
                maxLength={200}
                disabled={loading}
                autoComplete="off"
              />
              {errors.title && <span className="modal-field-error" role="alert">{errors.title}</span>}
            </div>

            {/* Description */}
            <div className="modal-field">
              <label className="modal-label" htmlFor="task-desc">
                DESCRIPTION <span style={{ fontWeight: 400, opacity: 0.6, fontSize: '0.75rem' }}>(optional)</span>
              </label>
              <textarea
                id="task-desc"
                className="modal-input modal-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what needs to be done..."
                maxLength={1000}
                rows={3}
                disabled={loading}
              />
            </div>

            {/* Status */}
            <div className="modal-field">
              <label className="modal-label" htmlFor="task-status">STATUS</label>
              <select
                id="task-status"
                className="modal-input modal-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                disabled={loading}
              >
                {STATUS_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Assign To */}
            <div className="modal-field">
              <label className="modal-label" htmlFor="task-employee">ASSIGN TO</label>
              <select
                id="task-employee"
                className={`modal-input modal-select${errors.assigned_to ? ' modal-input--error' : ''}`}
                value={assignedTo}
                onChange={(e) => { setAssignedTo(e.target.value); setErrors(p => ({ ...p, assigned_to: undefined })) }}
                disabled={loading}
              >
                <option value="">— Select employee —</option>
                {employees.map(emp => (
                  <option key={emp._id} value={emp._id}>{emp.name}</option>
                ))}
              </select>
              {errors.assigned_to && <span className="modal-field-error" role="alert">{errors.assigned_to}</span>}
            </div>

            {/* Project */}
            <div className="modal-field">
              <label className="modal-label" htmlFor="task-project">PROJECT</label>
              <select
                id="task-project"
                className={`modal-input modal-select${errors.project_id ? ' modal-input--error' : ''}`}
                value={projectId}
                onChange={(e) => { setProjectId(e.target.value); setErrors(p => ({ ...p, project_id: undefined })) }}
                disabled={loading}
              >
                <option value="">— Select project —</option>
                {projects.map(proj => (
                  <option key={proj._id} value={proj._id}>{proj.name}</option>
                ))}
              </select>
              {errors.project_id && <span className="modal-field-error" role="alert">{errors.project_id}</span>}
            </div>

            {submitError && (
              <div className="modal-submit-error" role="alert">
                {submitError}
              </div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn modal-btn--cancel"
                onClick={onClose}
                disabled={loading}
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="modal-btn modal-btn--submit"
                disabled={loading}
              >
                {loading ? 'CREATING...' : 'CREATE TASK'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
