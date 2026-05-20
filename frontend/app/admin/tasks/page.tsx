'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import TopNav from '../components/TopNav'
import BottomNav from '../components/BottomNav'
import { sanitizeInput, validateRequired, validateLength } from '@/utils/safe-render'

type TaskStatus = 'todo' | 'in_progress' | 'done'

interface PopulatedUser {
  _id: string
  name: string
  email: string
  role?: string
}

interface PopulatedProject {
  _id: string
  name: string
}

interface BackendTask {
  _id: string
  title: string
  description: string
  status: TaskStatus
  assigned_to: PopulatedUser | null
  project_id: PopulatedProject | null
  created_by: PopulatedUser | null
  createdAt: string
  updatedAt: string
}

interface Employee {
  _id: string
  name: string
  email: string
}

interface Project {
  _id: string
  name: string
}

type ModalMode = 'create' | 'edit' | null

interface FormState {
  title: string
  description: string
  status: TaskStatus
  assigned_to: string
  project_id: string
}

interface FormErrors {
  title?: string
  assigned_to?: string
  project_id?: string
}

const EMPTY_FORM: FormState = {
  title: '',
  description: '',
  status: 'todo',
  assigned_to: '',
  project_id: '',
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To-Do',
  in_progress: 'In Progress',
  done: 'Done',
}

const STATUS_COLOR: Record<TaskStatus, string> = {
  todo: '#f59e0b',
  in_progress: '#3b82f6',
  done: '#22c55e',
}

export default function AdminTasksPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ name?: string; email: string; role: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [tasks, setTasks] = useState<BackendTask[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')

  const [employees, setEmployees] = useState<Employee[]>([])
  const [projects, setProjects] = useState<Project[]>([])

  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [editingTask, setEditingTask] = useState<BackendTask | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<BackendTask | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const [banner, setBanner] = useState<{ msg: string; ok: boolean } | null>(null)

  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')

  const firstInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('user')
      if (!raw) { router.push('/login'); return }
      const parsed = JSON.parse(raw)
      if (!parsed?.id || parsed.role !== 'admin') { router.push('/login'); return }
      setUser(parsed)
    } catch {
      router.push('/login')
    }
  }, [router])

  const fetchTasks = useCallback(async (p: number) => {
    setLoading(true)
    setFetchError('')
    try {
      const res = await fetch(`/api/tasks?page=${p}&limit=10`, { credentials: 'same-origin' })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFetchError(body?.message || 'Failed to load tasks')
        return
      }
      setTasks(Array.isArray(body.data) ? body.data : [])
      setTotal(body.total ?? 0)
      setPage(body.page ?? p)
      setTotalPages(body.totalPages ?? 1)
    } catch {
      setFetchError('Unable to reach server')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchDropdownData = useCallback(async () => {
    try {
      const [empRes, projRes] = await Promise.all([
        fetch('/api/users', { credentials: 'same-origin' }),
        fetch('/api/projects?page=1&limit=100', { credentials: 'same-origin' }),
      ])
      const [empBody, projBody] = await Promise.all([empRes.json(), projRes.json()])
      if (empRes.ok && Array.isArray(empBody.data)) setEmployees(empBody.data)
      if (projRes.ok && Array.isArray(projBody.data)) setProjects(projBody.data)
    } catch {
      // dropdowns will be empty — user can still see tasks
    }
  }, [])

  useEffect(() => {
    if (user) {
      fetchTasks(1)
      fetchDropdownData()
    }
  }, [user, fetchTasks, fetchDropdownData])

  const showBanner = useCallback((msg: string, ok: boolean) => {
    setBanner({ msg, ok })
    setTimeout(() => setBanner(null), 4000)
  }, [])

  function validateForm(): boolean {
    const next: FormErrors = {}
    const title = sanitizeInput(form.title)
    if (!validateRequired(title)) {
      next.title = 'Task title is required'
    } else if (!validateLength(title, 1, 200)) {
      next.title = 'Title must be 1–200 characters'
    }
    if (!form.assigned_to) next.assigned_to = 'Assigned employee is required'
    if (!form.project_id) next.project_id = 'Project is required'
    setFormErrors(next)
    return Object.keys(next).length === 0
  }

  const openCreate = useCallback(() => {
    setForm(EMPTY_FORM)
    setFormErrors({})
    setSubmitError('')
    setModalMode('create')
  }, [])

  const openEdit = useCallback((t: BackendTask) => {
    setForm({
      title: t.title,
      description: t.description || '',
      status: t.status,
      assigned_to: t.assigned_to?._id || '',
      project_id: t.project_id?._id || '',
    })
    setFormErrors({})
    setSubmitError('')
    setEditingTask(t)
    setModalMode('edit')
  }, [])

  const closeModal = useCallback(() => {
    setModalMode(null)
    setEditingTask(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
    setSubmitError('')
  }, [])

  useEffect(() => {
    if (modalMode) {
      document.body.style.overflow = 'hidden'
      setTimeout(() => firstInputRef.current?.focus(), 50)
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [modalMode])

  useEffect(() => {
    if (!modalMode && !deleteTarget) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeModal(); setDeleteTarget(null) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modalMode, deleteTarget, closeModal])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    if (!validateForm()) return

    const title = sanitizeInput(form.title)
    const description = sanitizeInput(form.description)

    setSubmitting(true)
    try {
      let res: Response
      if (modalMode === 'create') {
        res = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ title, description, status: form.status, assigned_to: form.assigned_to, project_id: form.project_id }),
        })
      } else {
        res = await fetch(`/api/tasks/${editingTask!._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ title, description, status: form.status, assigned_to: form.assigned_to, project_id: form.project_id }),
        })
      }
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setSubmitError(body?.message || 'Operation failed'); return }

      closeModal()
      showBanner(
        modalMode === 'create' ? `Task "${title}" created.` : `Task "${title}" updated.`,
        true
      )
      fetchTasks(modalMode === 'create' ? 1 : page)
    } catch {
      setSubmitError('Unable to reach server. Please try again.')
    } finally {
      setSubmitting(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, modalMode, editingTask, page, closeModal, showBanner, fetchTasks])

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      const res = await fetch(`/api/tasks/${deleteTarget._id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setDeleteError(body?.message || 'Failed to delete task'); return }
      setDeleteTarget(null)
      showBanner(`Task "${deleteTarget.title}" deleted.`, true)
      const newPage = tasks.length === 1 && page > 1 ? page - 1 : page
      fetchTasks(newPage)
    } catch {
      setDeleteError('Unable to reach server.')
    } finally {
      setDeleting(false)
    }
  }, [deleteTarget, tasks.length, page, showBanner, fetchTasks])

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0d1f1e', color: '#fff', fontFamily: 'monospace' }}>
        Loading...
      </div>
    )
  }

  const filteredTasks = filterStatus === 'all' ? tasks : tasks.filter(t => t.status === filterStatus)

  const statusCounts = {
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
              <h1 className="proj-page-title">TASKS</h1>
              <span className="proj-page-subtitle">
                {loading ? '—' : `${total} total`}
              </span>
            </div>
            <button className="proj-btn proj-btn--primary" onClick={openCreate}>
              + NEW TASK
            </button>
          </div>

          {/* Banner */}
          {banner && (
            <div className={`proj-banner${banner.ok ? ' proj-banner--ok' : ' proj-banner--err'}`} role="status">
              {banner.msg}
            </div>
          )}

          {/* Status filter + stats bar */}
          {!loading && !fetchError && (
            <div className="tasks-filter-bar">
              {(['all', 'todo', 'in_progress', 'done'] as const).map(s => (
                <button
                  key={s}
                  className={`tasks-filter-btn${filterStatus === s ? ' tasks-filter-btn--active' : ''}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s === 'all' ? (
                    <>ALL <span className="tasks-filter-count">{total}</span></>
                  ) : (
                    <>
                      <span className="tasks-filter-dot" style={{ background: STATUS_COLOR[s] }} />
                      {STATUS_LABEL[s].toUpperCase()} <span className="tasks-filter-count">{statusCounts[s]}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Table card */}
          <div className="proj-table-card">
            {fetchError ? (
              <div className="proj-state-msg proj-state-msg--err">{fetchError}</div>
            ) : loading ? (
              <div className="proj-state-msg">Loading tasks...</div>
            ) : filteredTasks.length === 0 ? (
              <div className="proj-state-msg">
                {filterStatus === 'all' ? 'No tasks yet. Create one to get started.' : `No tasks with status "${STATUS_LABEL[filterStatus as TaskStatus]}".`}
              </div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table className="proj-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>TITLE</th>
                        <th>ASSIGNED TO</th>
                        <th>PROJECT</th>
                        <th>STATUS</th>
                        <th>CREATED</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTasks.map((t, i) => (
                        <tr key={t._id}>
                          <td className="proj-table-num">{filterStatus === 'all' ? (page - 1) * 10 + i + 1 : i + 1}</td>
                          <td className="proj-table-name">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span className="tasks-filter-dot" style={{ background: STATUS_COLOR[t.status], flexShrink: 0 }} />
                              {t.title}
                            </div>
                            {t.description && (
                              <div style={{ fontSize: '0.7rem', color: '#8faaa8', marginTop: '2px', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {t.description}
                              </div>
                            )}
                          </td>
                          <td className="proj-table-client">
                            {t.assigned_to ? (
                              <div>
                                <div style={{ color: '#c0d8d6' }}>{t.assigned_to.name}</div>
                                <div style={{ fontSize: '0.7rem', color: '#8faaa8' }}>{t.assigned_to.email}</div>
                              </div>
                            ) : '—'}
                          </td>
                          <td className="proj-table-client">{t.project_id?.name ?? '—'}</td>
                          <td>
                            <span
                              className="tasks-status-badge"
                              style={{ color: STATUS_COLOR[t.status], borderColor: STATUS_COLOR[t.status] }}
                            >
                              {STATUS_LABEL[t.status]}
                            </span>
                          </td>
                          <td className="proj-table-date">
                            {new Date(t.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="proj-table-actions">
                            <button
                              className="proj-action-btn proj-action-btn--edit"
                              onClick={() => openEdit(t)}
                              aria-label={`Edit ${t.title}`}
                            >
                              EDIT
                            </button>
                            <button
                              className="proj-action-btn proj-action-btn--delete"
                              onClick={() => { setDeleteError(''); setDeleteTarget(t) }}
                              aria-label={`Delete ${t.title}`}
                            >
                              DELETE
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination — only shown in 'all' view since filtered is client-side */}
                {filterStatus === 'all' && totalPages > 1 && (
                  <div className="proj-pagination">
                    <button className="proj-page-btn" disabled={page <= 1} onClick={() => fetchTasks(page - 1)}>
                      ← PREV
                    </button>
                    <span className="proj-page-info">{page} / {totalPages}</span>
                    <button className="proj-page-btn" disabled={page >= totalPages} onClick={() => fetchTasks(page + 1)}>
                      NEXT →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <BottomNav />

      {/* Create / Edit modal */}
      {modalMode && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="modal-panel">
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-num">{modalMode === 'create' ? '01' : '02'}</span>
                <h2 id="task-modal-title" className="modal-title">
                  {modalMode === 'create' ? 'NEW TASK' : 'EDIT TASK'}
                </h2>
              </div>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Close" disabled={submitting}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form" noValidate>
              <div className="modal-field">
                <label className="modal-label" htmlFor="task-title">TASK TITLE</label>
                <input
                  ref={firstInputRef}
                  id="task-title"
                  type="text"
                  className={`modal-input${formErrors.title ? ' modal-input--error' : ''}`}
                  value={form.title}
                  onChange={(e) => { setForm(f => ({ ...f, title: e.target.value })); setFormErrors(f => ({ ...f, title: undefined })) }}
                  placeholder="e.g. Implement login flow"
                  maxLength={200}
                  disabled={submitting}
                  autoComplete="off"
                />
                {formErrors.title && <span className="modal-field-error" role="alert">{formErrors.title}</span>}
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="task-desc">
                  DESCRIPTION <span style={{ fontWeight: 400, opacity: 0.6, fontSize: '0.75rem' }}>(optional)</span>
                </label>
                <textarea
                  id="task-desc"
                  className="modal-input modal-textarea"
                  value={form.description}
                  onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Task details..."
                  maxLength={2000}
                  disabled={submitting}
                  rows={3}
                />
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="task-status">STATUS</label>
                <select
                  id="task-status"
                  className="modal-input modal-select"
                  value={form.status}
                  onChange={(e) => setForm(f => ({ ...f, status: e.target.value as TaskStatus }))}
                  disabled={submitting}
                >
                  <option value="todo">To-Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="task-assigned">ASSIGN TO</label>
                <select
                  id="task-assigned"
                  className={`modal-input modal-select${formErrors.assigned_to ? ' modal-input--error' : ''}`}
                  value={form.assigned_to}
                  onChange={(e) => { setForm(f => ({ ...f, assigned_to: e.target.value })); setFormErrors(f => ({ ...f, assigned_to: undefined })) }}
                  disabled={submitting}
                >
                  <option value="">— Select employee —</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.name} ({emp.email})</option>
                  ))}
                </select>
                {formErrors.assigned_to && <span className="modal-field-error" role="alert">{formErrors.assigned_to}</span>}
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="task-project">PROJECT</label>
                <select
                  id="task-project"
                  className={`modal-input modal-select${formErrors.project_id ? ' modal-input--error' : ''}`}
                  value={form.project_id}
                  onChange={(e) => { setForm(f => ({ ...f, project_id: e.target.value })); setFormErrors(f => ({ ...f, project_id: undefined })) }}
                  disabled={submitting}
                >
                  <option value="">— Select project —</option>
                  {projects.map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
                {formErrors.project_id && <span className="modal-field-error" role="alert">{formErrors.project_id}</span>}
              </div>

              {submitError && (
                <div className="modal-submit-error" role="alert">{submitError}</div>
              )}

              <div className="modal-actions">
                <button type="button" className="modal-btn modal-btn--cancel" onClick={closeModal} disabled={submitting}>
                  CANCEL
                </button>
                <button type="submit" className="modal-btn modal-btn--submit" disabled={submitting}>
                  {submitting
                    ? (modalMode === 'create' ? 'CREATING...' : 'SAVING...')
                    : (modalMode === 'create' ? 'CREATE TASK' : 'SAVE CHANGES')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm dialog */}
      {deleteTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="del-task-title"
          onClick={(e) => { if (e.target === e.currentTarget && !deleting) setDeleteTarget(null) }}
        >
          <div className="modal-panel modal-panel--narrow">
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-num" style={{ color: '#ef4444' }}>!</span>
                <h2 id="del-task-title" className="modal-title">DELETE TASK</h2>
              </div>
              <button type="button" className="modal-close" onClick={() => setDeleteTarget(null)} aria-label="Close" disabled={deleting}>
                ✕
              </button>
            </div>

            <div style={{ padding: '16px 24px 8px', fontFamily: 'var(--font-mono)', fontSize: '13px', color: '#c0d8d6', lineHeight: 1.6 }}>
              Are you sure you want to delete{' '}
              <strong style={{ color: '#fff' }}>&quot;{deleteTarget.title}&quot;</strong>?
              <br />
              <span style={{ fontSize: '11px', color: '#8faaa8' }}>This action cannot be undone.</span>
            </div>

            {deleteError && (
              <div className="modal-submit-error" style={{ margin: '0 24px 8px' }} role="alert">
                {deleteError}
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="modal-btn modal-btn--cancel" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                CANCEL
              </button>
              <button type="button" className="modal-btn modal-btn--delete" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'DELETING...' : 'DELETE'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
