'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { validateEmail, validateRequired, validateLength, sanitizeInput } from '@/utils/safe-render'

interface Props {
  onClose: () => void
  onSuccess: (employeeName: string) => void
}

interface FormErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (pw.length === 0) return { score: 0, label: '', color: '' }
  let score = 0
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++

  if (score <= 1) return { score, label: 'WEAK', color: '#ef4444' }
  if (score <= 2) return { score, label: 'FAIR', color: '#f59e0b' }
  if (score <= 3) return { score, label: 'GOOD', color: '#3b82f6' }
  return { score, label: 'STRONG', color: '#22c55e' }
}

export default function AddEmployeeModal({ onClose, onSuccess }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)
  const firstInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    firstInputRef.current?.focus()
    // Trap scroll behind modal
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const pwStrength = getPasswordStrength(password)

  function validate(): boolean {
    const next: FormErrors = {}
    const cleanName = sanitizeInput(name)
    const cleanEmail = sanitizeInput(email)

    if (!validateRequired(cleanName)) {
      next.name = 'Full name is required'
    } else if (!validateLength(cleanName, 2, 80)) {
      next.name = 'Name must be 2–80 characters'
    }

    if (!validateRequired(cleanEmail)) {
      next.email = 'Email is required'
    } else if (!validateEmail(cleanEmail)) {
      next.email = 'Enter a valid email address'
    }

    if (!validateRequired(password)) {
      next.password = 'Password is required'
    } else if (!validateLength(password, 8, 128)) {
      next.password = 'Password must be at least 8 characters'
    }

    if (!validateRequired(confirmPassword)) {
      next.confirmPassword = 'Please confirm the password'
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match'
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
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: sanitizeInput(name),
          email: sanitizeInput(email),
          password,
        }),
      })

      const body = await res.json().catch(() => ({}))

      if (!res.ok) {
        setSubmitError(body?.message ?? 'Failed to create employee')
        return
      }

      onSuccess(sanitizeInput(name))
    } catch {
      setSubmitError('Unable to reach server. Please try again.')
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, email, password, confirmPassword, onSuccess])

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
            <span className="modal-num">03</span>
            <h2 id="modal-title" className="modal-title">ADD EMPLOYEE</h2>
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
          {/* Full Name */}
          <div className="modal-field">
            <label className="modal-label" htmlFor="emp-name">FULL NAME</label>
            <input
              ref={firstInputRef}
              id="emp-name"
              type="text"
              className={`modal-input${errors.name ? ' modal-input--error' : ''}`}
              value={name}
              onChange={(e) => { setName(e.target.value); setErrors(p => ({ ...p, name: undefined })) }}
              placeholder="e.g. Riya Sharma"
              maxLength={80}
              disabled={loading}
              autoComplete="off"
            />
            {errors.name && <span className="modal-field-error" role="alert">{errors.name}</span>}
          </div>

          {/* Email */}
          <div className="modal-field">
            <label className="modal-label" htmlFor="emp-email">EMAIL ADDRESS</label>
            <input
              id="emp-email"
              type="email"
              className={`modal-input${errors.email ? ' modal-input--error' : ''}`}
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })) }}
              placeholder="employee@company.com"
              maxLength={254}
              disabled={loading}
              autoComplete="off"
            />
            {errors.email && <span className="modal-field-error" role="alert">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="modal-field">
            <label className="modal-label" htmlFor="emp-password">SET PASSWORD</label>
            <div className="modal-input-wrapper">
              <input
                id="emp-password"
                type={showPassword ? 'text' : 'password'}
                className={`modal-input modal-input--with-toggle${errors.password ? ' modal-input--error' : ''}`}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })) }}
                placeholder="Min. 8 characters"
                maxLength={128}
                disabled={loading}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="modal-pw-toggle"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? '○' : '●'}
              </button>
            </div>
            {password.length > 0 && (
              <div className="modal-pw-strength">
                <div className="modal-pw-strength-bars">
                  {[1, 2, 3, 4].map(i => (
                    <div
                      key={i}
                      className="modal-pw-strength-bar"
                      style={{ background: pwStrength.score >= i ? pwStrength.color : '#1b3030' }}
                    />
                  ))}
                </div>
                <span className="modal-pw-strength-label" style={{ color: pwStrength.color }}>
                  {pwStrength.label}
                </span>
              </div>
            )}
            {errors.password && <span className="modal-field-error" role="alert">{errors.password}</span>}
          </div>

          {/* Confirm Password */}
          <div className="modal-field">
            <label className="modal-label" htmlFor="emp-confirm">CONFIRM PASSWORD</label>
            <div className="modal-input-wrapper">
              <input
                id="emp-confirm"
                type={showConfirm ? 'text' : 'password'}
                className={`modal-input modal-input--with-toggle${errors.confirmPassword ? ' modal-input--error' : ''}`}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setErrors(p => ({ ...p, confirmPassword: undefined })) }}
                placeholder="Re-enter password"
                maxLength={128}
                disabled={loading}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="modal-pw-toggle"
                onClick={() => setShowConfirm(v => !v)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showConfirm ? '○' : '●'}
              </button>
            </div>
            {errors.confirmPassword && <span className="modal-field-error" role="alert">{errors.confirmPassword}</span>}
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
              {loading ? 'CREATING...' : 'CREATE EMPLOYEE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
