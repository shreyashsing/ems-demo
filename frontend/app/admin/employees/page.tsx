'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import TopNav from '../components/TopNav'
import BottomNav from '../components/BottomNav'
import { sanitizeInput, validateRequired, validateLength, validateEmail } from '@/utils/safe-render'

interface Employee {
  _id: string
  name: string
  email: string
  role: string
  createdAt: string
  updatedAt: string
}

type ModalMode = 'create' | 'edit' | null

interface CreateForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

interface EditForm {
  name: string
  email: string
}

interface CreateErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

interface EditErrors {
  name?: string
  email?: string
}

const EMPTY_CREATE: CreateForm = { name: '', email: '', password: '', confirmPassword: '' }
const EMPTY_EDIT: EditForm = { name: '', email: '' }

function getPasswordStrength(pw: string): { label: string; color: string; width: string } {
  if (pw.length === 0) return { label: '', color: 'transparent', width: '0%' }
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  if (score <= 1) return { label: 'Weak', color: '#ef4444', width: '25%' }
  if (score === 2) return { label: 'Fair', color: '#f59e0b', width: '50%' }
  if (score === 3) return { label: 'Good', color: '#3b82f6', width: '75%' }
  return { label: 'Strong', color: '#22c55e', width: '100%' }
}

export default function AdminEmployeesPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ name?: string; email: string; role: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [employees, setEmployees] = useState<Employee[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')

  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [createForm, setCreateForm] = useState<CreateForm>(EMPTY_CREATE)
  const [editForm, setEditForm] = useState<EditForm>(EMPTY_EDIT)
  const [createErrors, setCreateErrors] = useState<CreateErrors>({})
  const [editErrors, setEditErrors] = useState<EditErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null)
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

  const fetchEmployees = useCallback(async (p: number) => {
    setLoading(true)
    setFetchError('')
    try {
      const res = await fetch(`/api/users?page=${p}&limit=10`, { credentials: 'same-origin' })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFetchError(body?.message || 'Failed to load employees')
        return
      }
      setEmployees(Array.isArray(body.data) ? body.data : [])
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
    if (user) fetchEmployees(1)
  }, [user, fetchEmployees])

  const showBanner = useCallback((msg: string, ok: boolean) => {
    setBanner({ msg, ok })
    setTimeout(() => setBanner(null), 4000)
  }, [])

  function validateCreateForm(): boolean {
    const next: CreateErrors = {}
    const name = sanitizeInput(createForm.name)
    const email = sanitizeInput(createForm.email)
    const pw = createForm.password

    if (!validateRequired(name)) {
      next.name = 'Full name is required'
    } else if (!validateLength(name, 1, 100)) {
      next.name = 'Name must be 1–100 characters'
    }
    if (!validateRequired(email)) {
      next.email = 'Email is required'
    } else if (!validateEmail(email)) {
      next.email = 'Enter a valid email address'
    }
    if (!validateRequired(pw)) {
      next.password = 'Password is required'
    } else if (pw.length < 8) {
      next.password = 'Password must be at least 8 characters'
    } else if (pw.length > 128) {
      next.password = 'Password must be under 128 characters'
    }
    if (pw !== createForm.confirmPassword) {
      next.confirmPassword = 'Passwords do not match'
    }
    setCreateErrors(next)
    return Object.keys(next).length === 0
  }

  function validateEditForm(): boolean {
    const next: EditErrors = {}
    const name = sanitizeInput(editForm.name)
    const email = sanitizeInput(editForm.email)

    if (!validateRequired(name)) {
      next.name = 'Full name is required'
    } else if (!validateLength(name, 1, 100)) {
      next.name = 'Name must be 1–100 characters'
    }
    if (!validateRequired(email)) {
      next.email = 'Email is required'
    } else if (!validateEmail(email)) {
      next.email = 'Enter a valid email address'
    }
    setEditErrors(next)
    return Object.keys(next).length === 0
  }

  const openCreate = useCallback(() => {
    setCreateForm(EMPTY_CREATE)
    setCreateErrors({})
    setSubmitError('')
    setShowPassword(false)
    setShowConfirm(false)
    setModalMode('create')
  }, [])

  const openEdit = useCallback((emp: Employee) => {
    setEditForm({ name: emp.name, email: emp.email })
    setEditErrors({})
    setSubmitError('')
    setEditingEmployee(emp)
    setModalMode('edit')
  }, [])

  const closeModal = useCallback(() => {
    setModalMode(null)
    setEditingEmployee(null)
    setCreateForm(EMPTY_CREATE)
    setEditForm(EMPTY_EDIT)
    setCreateErrors({})
    setEditErrors({})
    setSubmitError('')
    setShowPassword(false)
    setShowConfirm(false)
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

  const handleCreate = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    if (!validateCreateForm()) return

    const name = sanitizeInput(createForm.name)
    const email = sanitizeInput(createForm.email).toLowerCase()
    const password = createForm.password

    setSubmitting(true)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ name, email, password }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setSubmitError(body?.message || 'Failed to create employee'); return }
      closeModal()
      showBanner(`Employee "${name}" created successfully.`, true)
      fetchEmployees(1)
    } catch {
      setSubmitError('Unable to reach server. Please try again.')
    } finally {
      setSubmitting(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createForm, closeModal, showBanner, fetchEmployees])

  const handleEdit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    if (!validateEditForm()) return

    const name = sanitizeInput(editForm.name)
    const email = sanitizeInput(editForm.email).toLowerCase()

    setSubmitting(true)
    try {
      const res = await fetch(`/api/users/${editingEmployee!._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ name, email }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setSubmitError(body?.message || 'Failed to update employee'); return }
      closeModal()
      showBanner(`Employee "${name}" updated successfully.`, true)
      fetchEmployees(page)
    } catch {
      setSubmitError('Unable to reach server. Please try again.')
    } finally {
      setSubmitting(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editForm, editingEmployee, page, closeModal, showBanner, fetchEmployees])

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      const res = await fetch(`/api/users/${deleteTarget._id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setDeleteError(body?.message || 'Failed to delete employee'); return }
      setDeleteTarget(null)
      showBanner(`Employee "${deleteTarget.name}" deleted.`, true)
      const newPage = employees.length === 1 && page > 1 ? page - 1 : page
      fetchEmployees(newPage)
    } catch {
      setDeleteError('Unable to reach server.')
    } finally {
      setDeleting(false)
    }
  }, [deleteTarget, employees.length, page, showBanner, fetchEmployees])

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0d1f1e', color: '#fff', fontFamily: 'monospace' }}>
        Loading...
      </div>
    )
  }

  const pwStrength = getPasswordStrength(createForm.password)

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
              <h1 className="proj-page-title">EMPLOYEES</h1>
              <span className="proj-page-subtitle">
                {loading ? '—' : `${total} total`}
              </span>
            </div>
            <button className="proj-btn proj-btn--primary" onClick={openCreate}>
              + ADD EMPLOYEE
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
              <div className="proj-state-msg">Loading employees...</div>
            ) : employees.length === 0 ? (
              <div className="proj-state-msg">No employees yet. Add one to get started.</div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table className="proj-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>NAME</th>
                        <th>EMAIL</th>
                        <th>ROLE</th>
                        <th>JOINED</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((emp, i) => (
                        <tr key={emp._id}>
                          <td className="proj-table-num">{(page - 1) * 10 + i + 1}</td>
                          <td className="proj-table-name">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{
                                width: '28px', height: '28px', borderRadius: '50%',
                                background: '#1a3a38', border: '1px solid #1a9e8f',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '11px', color: '#1a9e8f', fontWeight: 700, flexShrink: 0,
                              }}>
                                {emp.name.charAt(0).toUpperCase()}
                              </div>
                              {emp.name}
                            </div>
                          </td>
                          <td className="proj-table-client">{emp.email}</td>
                          <td>
                            <span style={{
                              display: 'inline-block', padding: '2px 8px',
                              border: '1px solid #1a9e8f', borderRadius: '3px',
                              color: '#1a9e8f', fontSize: '10px', letterSpacing: '0.05em',
                              textTransform: 'uppercase',
                            }}>
                              {emp.role}
                            </span>
                          </td>
                          <td className="proj-table-date">
                            {new Date(emp.createdAt).toLocaleDateString('en-GB', {
                              day: '2-digit', month: 'short', year: 'numeric',
                            })}
                          </td>
                          <td className="proj-table-actions">
                            <button
                              className="proj-action-btn proj-action-btn--edit"
                              onClick={() => openEdit(emp)}
                              aria-label={`Edit ${emp.name}`}
                            >
                              EDIT
                            </button>
                            <button
                              className="proj-action-btn proj-action-btn--delete"
                              onClick={() => { setDeleteError(''); setDeleteTarget(emp) }}
                              aria-label={`Delete ${emp.name}`}
                            >
                              DELETE
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="proj-pagination">
                    <button className="proj-page-btn" disabled={page <= 1} onClick={() => fetchEmployees(page - 1)}>
                      ← PREV
                    </button>
                    <span className="proj-page-info">{page} / {totalPages}</span>
                    <button className="proj-page-btn" disabled={page >= totalPages} onClick={() => fetchEmployees(page + 1)}>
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

      {/* Create modal */}
      {modalMode === 'create' && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="emp-create-title"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="modal-panel">
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-num">01</span>
                <h2 id="emp-create-title" className="modal-title">ADD EMPLOYEE</h2>
              </div>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Close" disabled={submitting}>
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="modal-form" noValidate>
              <div className="modal-field">
                <label className="modal-label" htmlFor="emp-name">FULL NAME</label>
                <input
                  ref={firstInputRef}
                  id="emp-name"
                  type="text"
                  className={`modal-input${createErrors.name ? ' modal-input--error' : ''}`}
                  value={createForm.name}
                  onChange={(e) => { setCreateForm(f => ({ ...f, name: e.target.value })); setCreateErrors(f => ({ ...f, name: undefined })) }}
                  placeholder="e.g. Jane Smith"
                  maxLength={100}
                  disabled={submitting}
                  autoComplete="off"
                />
                {createErrors.name && <span className="modal-field-error" role="alert">{createErrors.name}</span>}
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="emp-email">EMAIL ADDRESS</label>
                <input
                  id="emp-email"
                  type="email"
                  className={`modal-input${createErrors.email ? ' modal-input--error' : ''}`}
                  value={createForm.email}
                  onChange={(e) => { setCreateForm(f => ({ ...f, email: e.target.value })); setCreateErrors(f => ({ ...f, email: undefined })) }}
                  placeholder="e.g. jane@company.com"
                  maxLength={200}
                  disabled={submitting}
                  autoComplete="off"
                />
                {createErrors.email && <span className="modal-field-error" role="alert">{createErrors.email}</span>}
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="emp-password">SET PASSWORD</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="emp-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`modal-input${createErrors.password ? ' modal-input--error' : ''}`}
                    style={{ paddingRight: '52px' }}
                    value={createForm.password}
                    onChange={(e) => { setCreateForm(f => ({ ...f, password: e.target.value })); setCreateErrors(f => ({ ...f, password: undefined, confirmPassword: undefined })) }}
                    placeholder="Min. 8 characters"
                    maxLength={128}
                    disabled={submitting}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    disabled={submitting}
                    style={{
                      position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#8faaa8', fontSize: '11px', padding: '2px 4px',
                    }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
                {createForm.password && (
                  <div style={{ marginTop: '6px' }}>
                    <div style={{ height: '3px', background: '#1b3030', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: pwStrength.width, background: pwStrength.color, transition: 'width 0.3s, background 0.3s' }} />
                    </div>
                    <span style={{ fontSize: '10px', color: pwStrength.color, marginTop: '3px', display: 'inline-block' }}>
                      {pwStrength.label}
                    </span>
                  </div>
                )}
                {createErrors.password && <span className="modal-field-error" role="alert">{createErrors.password}</span>}
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="emp-confirm">CONFIRM PASSWORD</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="emp-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className={`modal-input${createErrors.confirmPassword ? ' modal-input--error' : ''}`}
                    style={{ paddingRight: '52px' }}
                    value={createForm.confirmPassword}
                    onChange={(e) => { setCreateForm(f => ({ ...f, confirmPassword: e.target.value })); setCreateErrors(f => ({ ...f, confirmPassword: undefined })) }}
                    placeholder="Re-enter password"
                    maxLength={128}
                    disabled={submitting}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(v => !v)}
                    disabled={submitting}
                    style={{
                      position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#8faaa8', fontSize: '11px', padding: '2px 4px',
                    }}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
                {createErrors.confirmPassword && <span className="modal-field-error" role="alert">{createErrors.confirmPassword}</span>}
              </div>

              {submitError && (
                <div className="modal-submit-error" role="alert">{submitError}</div>
              )}

              <div className="modal-actions">
                <button type="button" className="modal-btn modal-btn--cancel" onClick={closeModal} disabled={submitting}>
                  CANCEL
                </button>
                <button type="submit" className="modal-btn modal-btn--submit" disabled={submitting}>
                  {submitting ? 'CREATING...' : 'ADD EMPLOYEE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {modalMode === 'edit' && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="emp-edit-title"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="modal-panel">
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-num">02</span>
                <h2 id="emp-edit-title" className="modal-title">EDIT EMPLOYEE</h2>
              </div>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Close" disabled={submitting}>
                ✕
              </button>
            </div>

            <form onSubmit={handleEdit} className="modal-form" noValidate>
              <div className="modal-field">
                <label className="modal-label" htmlFor="emp-edit-name">FULL NAME</label>
                <input
                  ref={firstInputRef}
                  id="emp-edit-name"
                  type="text"
                  className={`modal-input${editErrors.name ? ' modal-input--error' : ''}`}
                  value={editForm.name}
                  onChange={(e) => { setEditForm(f => ({ ...f, name: e.target.value })); setEditErrors(f => ({ ...f, name: undefined })) }}
                  placeholder="e.g. Jane Smith"
                  maxLength={100}
                  disabled={submitting}
                  autoComplete="off"
                />
                {editErrors.name && <span className="modal-field-error" role="alert">{editErrors.name}</span>}
              </div>

              <div className="modal-field">
                <label className="modal-label" htmlFor="emp-edit-email">EMAIL ADDRESS</label>
                <input
                  id="emp-edit-email"
                  type="email"
                  className={`modal-input${editErrors.email ? ' modal-input--error' : ''}`}
                  value={editForm.email}
                  onChange={(e) => { setEditForm(f => ({ ...f, email: e.target.value })); setEditErrors(f => ({ ...f, email: undefined })) }}
                  placeholder="e.g. jane@company.com"
                  maxLength={200}
                  disabled={submitting}
                  autoComplete="off"
                />
                {editErrors.email && <span className="modal-field-error" role="alert">{editErrors.email}</span>}
              </div>

              {submitError && (
                <div className="modal-submit-error" role="alert">{submitError}</div>
              )}

              <div className="modal-actions">
                <button type="button" className="modal-btn modal-btn--cancel" onClick={closeModal} disabled={submitting}>
                  CANCEL
                </button>
                <button type="submit" className="modal-btn modal-btn--submit" disabled={submitting}>
                  {submitting ? 'SAVING...' : 'SAVE CHANGES'}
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
          aria-labelledby="del-emp-title"
          onClick={(e) => { if (e.target === e.currentTarget && !deleting) setDeleteTarget(null) }}
        >
          <div className="modal-panel modal-panel--narrow">
            <div className="modal-header">
              <div className="modal-header-left">
                <span className="modal-num" style={{ color: '#ef4444' }}>!</span>
                <h2 id="del-emp-title" className="modal-title">DELETE EMPLOYEE</h2>
              </div>
              <button type="button" className="modal-close" onClick={() => setDeleteTarget(null)} aria-label="Close" disabled={deleting}>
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
