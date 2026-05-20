'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import TopNav from '../components/TopNav'
import BottomNav from '../components/BottomNav'
import { sanitizeInput, validateRequired, validateLength } from '@/utils/safe-render'

interface Project {
  _id: string
  name: string
  client_id: string
  createdAt: string
  updatedAt: string
}

interface PaginatedProjects {
  data: Project[]
  total: number
  page: number
  limit: number
  totalPages: number
}

type ModalMode = 'create' | 'edit' | null

interface FormState {
  name: string
  client_id: string
}

interface FormErrors {
  name?: string
  client_id?: string
}

const EMPTY_FORM: FormState = { name: '', client_id: '' }

export default function AdminProjectsPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ name?: string; email: string; role: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [projects, setProjects] = useState<Project[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')

  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const [banner, setBanner] = useState<{ msg: string; ok: boolean } | null>(null)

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

  const fetchProjects = useCallback(async (p: number) => {
    setLoading(true)
    setFetchError('')
    try {
      const res = await fetch(`/api/projects?page=${p}&limit=10`, { credentials: 'same-origin' })
      const body = await res.json()
      if (!res.ok) {
        setFetchError(body?.message || 'Failed to load projects')
        return
      }
      setProjects(Array.isArray(body.data) ? body.data : [])
      setTotal(body.pagination?.total ?? 0)
      setPage(body.pagination?.page ?? p)
      setTotalPages(body.pagination?.totalPages ?? 1)
    } catch {
      setFetchError('Unable to reach server')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) fetchProjects(1)
  }, [user, fetchProjects])

  const showBanner = useCallback((msg: string, ok: boolean) => {
    setBanner({ msg, ok })
    setTimeout(() => setBanner(null), 4000)
  }, [])

  function validateForm(): boolean {
    const next: FormErrors = {}
    const name = sanitizeInput(form.name)
    const client = sanitizeInput(form.client_id)
    if (!validateRequired(name)) {
      next.name = 'Project name is required'
    } else if (!validateLength(name, 1, 200)) {
      next.name = 'Project name must be 1–200 characters'
    }
    if (client && !validateLength(client, 1, 100)) {
      next.client_id = 'Client must be 1–100 characters'
    }
    setFormErrors(next)
    return Object.keys(next).length === 0
  }

  const openCreate = useCallback(() => {
    setForm(EMPTY_FORM)
    setFormErrors({})
    setSubmitError('')
    setModalMode('create')
  }, [])

  const openEdit = useCallback((p: Project) => {
    setForm({ name: p.name, client_id: p.client_id || '' })
    setFormErrors({})
    setSubmitError('')
    setEditingProject(p)
    setModalMode('edit')
  }, [])

  const closeModal = useCallback(() => {
    setModalMode(null)
    setEditingProject(null)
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
      if (e.key === 'Escape') {
        closeModal()
        setDeleteTarget(null)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modalMode, deleteTarget, closeModal])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    if (!validateForm()) return

    const name = sanitizeInput(form.name)
    const client_id = sanitizeInput(form.client_id) || 'Internal'

    setSubmitting(true)
    try {
      let res: Response
      if (modalMode === 'create') {
        res = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ name, client_id }),
        })
      } else {
        res = await fetch(`/api/projects/${editingProject!._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ name, client_id }),
        })
      }

      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setSubmitError(body?.message || 'Operation failed')
        return
      }

      closeModal()
      showBanner(
        modalMode === 'create' ? `Project "${name}" created.` : `Project "${name}" updated.`,
        true
      )
      fetchProjects(modalMode === 'create' ? 1 : page)
    } catch {
      setSubmitError('Unable to reach server. Please try again.')
    } finally {
      setSubmitting(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, modalMode, editingProject, page, closeModal, showBanner, fetchProjects])

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      const res = await fetch(`/api/projects/${deleteTarget._id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setDeleteError(body?.message || 'Failed to delete project')
        return
      }
      setDeleteTarget(null)
      showBanner(`Project "${deleteTarget.name}" deleted.`, true)
      const newPage = projects.length === 1 && page > 1 ? page - 1 : page
      fetchProjects(newPage)
    } catch {
      setDeleteError('Unable to reach server.')
    } finally {
      setDeleting(false)
    }
  }, [deleteTarget, projects.length, page, showBanner, fetchProjects])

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
          </div>

          {/* Page header */}
          <div className="proj-page-header">
            <div className="proj-page-header-left">
              <h1 className="proj-page-title">PROJECTS</h1>
              <span className="proj-page-subtitle">
                {loading ? '—' : `${total} total`}
              </span>
            </div>
            <button className="proj-btn proj-btn--primary" onClick={openCreate}>
              + NEW PROJECT
            </button>
          </div>

          {/* Banner */}
          {banner && (
            <div className={`proj-banner${banner.ok ? ' proj-banner--ok' : ' proj-banner--err'}`} role="status">
              {banner.msg}
            </div>
          )}

          {/* Table card */}
          <div className="proj-table-card">
            {fetchError ? (
              <div className="proj-state-msg proj-state-msg--err">{fetchError}</div>
            ) : loading ? (
              <div className="proj-state-msg">Loading projects...</div>
            ) : projects.length === 0 ? (
              <div className="proj-state-msg">No projects yet. Create one to get started.</div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table className="proj-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>NAME</th>
                        <th>CLIENT</th>
                        <th>CREATED</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((p, i) => (
                        <tr key={p._id}>
                          <td className="proj-table-num">{(page - 1) * 10 + i + 1}</td>
                          <td className="proj-table-name">{p.name}</td>
                          <td className="proj-table-client">{p.client_id || 'Internal'}</td>
                          <td className="proj-table-date">
                            {new Date(p.createdAt).toLocaleDateString('en-GB', {
                              day: '2-digit', month: 'short', year: 'numeric',
                            })}
                          </td>
                          <td className="proj-table-actions">
                            <button
                              className="proj-action-btn proj-action-btn--edit"
                              onClick={() => openEdit(p)}
                              aria-label={`Edit ${p.name}`}
                            >
                              EDIT
                            </button>
                            <button
                              className="proj-action-btn proj-action-btn--delete"
                              onClick={() => { setDeleteError(''); setDeleteTarget(p) }}
                              aria-label={`Delete ${p.name}`}
                            >
                              DELETE
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="proj-pagination">
                    <button
                      className="proj-page-btn"
                      disabled={page <= 1}
                      onClick={() => fetchProjects(page - 1)}
                    >
                      ← PREV
                    </button>
                    <span className="proj-page-info">
                      {page} / {totalPages}
                    </span>
                    <button
                      className="proj-page-btn"
                      disabled={page >= totalPages}
                      onClick={() => fetchProjects(page + 1)}
                    >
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
          aria-labelledby="proj-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="modal-panel">
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-num">{modalMode === 'create' ? '01' : '02'}</span>
                <h2 id="proj-modal-title" className="modal-title">
                  {modalMode === 'create' ? 'NEW PROJECT' : 'EDIT PROJECT'}
                </h2>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
                aria-label="Close"
                disabled={submitting}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form" noValidate>
              <div className="modal-field">
                <label className="modal-label" htmlFor="proj-name">PROJECT NAME</label>
                <input
                  ref={firstInputRef}
                  id="proj-name"
                  type="text"
                  className={`modal-input${formErrors.name ? ' modal-input--error' : ''}`}
                  value={form.name}
                  onChange={(e) => { setForm(f => ({ ...f, name: e.target.value })); setFormErrors(f => ({ ...f, name: undefined })) }}
                  placeholder="e.g. Client Portal Redesign"
                  maxLength={200}
                  disabled={submitting}
                  autoComplete="off"
                />
                {formErrors.name && <span className="modal-field-error" role="alert">{formErrors.name}</span>}
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="proj-client">
                  CLIENT <span style={{ fontWeight: 400, opacity: 0.6, fontSize: '0.75rem' }}>(optional — defaults to Internal)</span>
                </label>
                <input
                  id="proj-client"
                  type="text"
                  className={`modal-input${formErrors.client_id ? ' modal-input--error' : ''}`}
                  value={form.client_id}
                  onChange={(e) => { setForm(f => ({ ...f, client_id: e.target.value })); setFormErrors(f => ({ ...f, client_id: undefined })) }}
                  placeholder="e.g. Acme Corp"
                  maxLength={100}
                  disabled={submitting}
                  autoComplete="off"
                />
                {formErrors.client_id && <span className="modal-field-error" role="alert">{formErrors.client_id}</span>}
              </div>

              {submitError && (
                <div className="modal-submit-error" role="alert">{submitError}</div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn modal-btn--cancel"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="modal-btn modal-btn--submit"
                  disabled={submitting}
                >
                  {submitting
                    ? (modalMode === 'create' ? 'CREATING...' : 'SAVING...')
                    : (modalMode === 'create' ? 'CREATE PROJECT' : 'SAVE CHANGES')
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
          aria-labelledby="del-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget && !deleting) setDeleteTarget(null) }}
        >
          <div className="modal-panel modal-panel--narrow">
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-num" style={{ color: '#ef4444' }}>!</span>
                <h2 id="del-modal-title" className="modal-title">DELETE PROJECT</h2>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close"
                disabled={deleting}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '16px 24px 8px', fontFamily: 'var(--font-mono)', fontSize: '13px', color: '#c0d8d6', lineHeight: 1.6 }}>
              Are you sure you want to delete{' '}
              <strong style={{ color: '#fff' }}>&quot;{deleteTarget.name}&quot;</strong>?
              <br />
              <span style={{ fontSize: '11px', color: '#8faaa8' }}>This action cannot be undone.</span>
            </div>

            {deleteError && (
              <div className="modal-submit-error" style={{ margin: '0 24px 8px' }} role="alert">
                {deleteError}
              </div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn modal-btn--cancel"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="modal-btn modal-btn--delete"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'DELETING...' : 'DELETE'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
