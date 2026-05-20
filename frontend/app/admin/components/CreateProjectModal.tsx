'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { sanitizeInput, validateRequired, validateLength } from '@/utils/safe-render'

interface Props {
  onClose: () => void
  onSuccess: (projectName: string) => void
}

interface FormErrors {
  name?: string
  client_id?: string
}

export default function CreateProjectModal({ onClose, onSuccess }: Props) {
  const [name, setName] = useState('')
  const [clientId, setClientId] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)
  const firstInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    firstInputRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  function validate(): boolean {
    const next: FormErrors = {}
    const cleanName = sanitizeInput(name)
    const cleanClientId = sanitizeInput(clientId)

    if (!validateRequired(cleanName)) {
      next.name = 'Project name is required'
    } else if (!validateLength(cleanName, 2, 120)) {
      next.name = 'Project name must be 2–120 characters'
    }

    if (cleanClientId && !validateLength(cleanClientId, 2, 80)) {
      next.client_id = 'Client name must be 2–80 characters'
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
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: sanitizeInput(name),
          client_id: sanitizeInput(clientId) || 'Internal',
        }),
      })

      const body = await res.json().catch(() => ({}))

      if (!res.ok) {
        setSubmitError(body?.message ?? 'Failed to create project')
        return
      }

      onSuccess(sanitizeInput(name))
    } catch {
      setSubmitError('Unable to reach server. Please try again.')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, clientId, onSuccess])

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
            <span className="modal-num">01</span>
            <h2 id="modal-title" className="modal-title">NEW PROJECT</h2>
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

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {/* Project Name */}
          <div className="modal-field">
            <label className="modal-label" htmlFor="proj-name">PROJECT NAME</label>
            <input
              ref={firstInputRef}
              id="proj-name"
              type="text"
              className={`modal-input${errors.name ? ' modal-input--error' : ''}`}
              value={name}
              onChange={(e) => { setName(e.target.value); setErrors(p => ({ ...p, name: undefined })) }}
              placeholder="e.g. Client Portal Redesign"
              maxLength={120}
              disabled={loading}
              autoComplete="off"
            />
            {errors.name && <span className="modal-field-error" role="alert">{errors.name}</span>}
          </div>

          {/* Client */}
          <div className="modal-field">
            <label className="modal-label" htmlFor="proj-client">
              CLIENT <span style={{ fontWeight: 400, opacity: 0.6, fontSize: '0.75rem' }}>(optional — defaults to Internal)</span>
            </label>
            <input
              id="proj-client"
              type="text"
              className={`modal-input${errors.client_id ? ' modal-input--error' : ''}`}
              value={clientId}
              onChange={(e) => { setClientId(e.target.value); setErrors(p => ({ ...p, client_id: undefined })) }}
              placeholder="e.g. Acme Corp"
              maxLength={80}
              disabled={loading}
              autoComplete="off"
            />
            {errors.client_id && <span className="modal-field-error" role="alert">{errors.client_id}</span>}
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
              {loading ? 'CREATING...' : 'CREATE PROJECT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
