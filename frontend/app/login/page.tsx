'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { validateEmail, validateRequired, sanitizeInput } from '@/utils/safe-render'
import { loginRequest } from '@/utils/api'
import './login.css'

type Role = 'employee' | 'admin'

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 5 * 60 * 1000
const STORAGE_KEY = 'login_lockout'

const readLockout = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { attempts: 0, lockedUntil: null }
    return JSON.parse(raw) as { attempts: number; lockedUntil: number | null }
  } catch {
    return { attempts: 0, lockedUntil: null }
  }
}

const writeLockout = (attempts: number, lockedUntil: number | null) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ attempts, lockedUntil }))
  } catch { /* storage full or unavailable */ }
}

const clearLockout = () => {
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
}

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('employee')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)

  useEffect(() => {
    const { attempts, lockedUntil } = readLockout()
    setAttempts(attempts)
    setLockedUntil(lockedUntil)
  }, [])

  const isLocked = lockedUntil !== null && Date.now() < lockedUntil
  const remainingLockSecs = isLocked ? Math.ceil(((lockedUntil ?? 0) - Date.now()) / 1000) : 0

  const handleSubmit = useCallback(async (e: { preventDefault(): void }) => {
    e.preventDefault()
    setError('')

    if (isLocked) {
      setError(`Too many failed attempts. Try again in ${remainingLockSecs}s.`)
      return
    }

    const cleanEmail = sanitizeInput(email)

    if (!validateEmail(cleanEmail)) {
      setError('Please enter a valid email')
      return
    }

    if (!validateRequired(password)) {
      setError('Password is required')
      return
    }

    setLoading(true)

    try {
      const data = await loginRequest({ email: cleanEmail, password, requestedRole: role, rememberMe })

      setAttempts(0)
      setLockedUntil(null)
      clearLockout()

      // Store only minimal non-sensitive fields — no tokens, no passwords
      sessionStorage.setItem('user', JSON.stringify({
        id: data.user.id,
        name: data.user.name,
        role: data.user.role,
      }))

      // replace() so login page is not kept in browser history
      if (data.user.role === 'admin') {
        router.replace('/admin/dashboard')
      } else {
        router.replace('/employee/dashboard')
      }
    } catch (err) {
      const status = (err as Error & { status?: number }).status
      const msg = err instanceof Error ? err.message : 'Invalid credentials'

      if (status === 429) {
        setError(msg)
        return
      }

      const newAttempts = attempts + 1
      const newLockedUntil = newAttempts >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : null
      setAttempts(newAttempts)
      setLockedUntil(newLockedUntil)
      writeLockout(newAttempts, newLockedUntil)
      if (newLockedUntil) {
        setError('Too many failed attempts. Try again in 5 minutes.')
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }, [email, password, role, attempts, isLocked, remainingLockSecs, router])

  return (
    <div className="login-container">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/login-bg.jpg"
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      />
      <div className="login-card-outer">
      <div className="login-card">
        <div className="login-header">
          <div className="login-subtitle">LEVEL UP YOUR PRODUCTIVITY</div>
          <h1 className="login-title">
            <span className="login-arrow">&#x00BB;</span>
            LOGIN
            <span className="login-arrow">&#x00AB;</span>
          </h1>
          <div className="login-tagline">ACCESS YOUR COMMAND CENTER</div>
        </div>

        <div className="role-selector">
          <button
            type="button"
            className={`role-btn${role === 'employee' ? ' role-btn--active' : ''}`}
            onClick={() => { setRole('employee'); setError('') }}
            disabled={loading}
            aria-pressed={role === 'employee'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            EMPLOYEE
          </button>
          <button
            type="button"
            className={`role-btn${role === 'admin' ? ' role-btn--active' : ''}`}
            onClick={() => { setRole('admin'); setError('') }}
            disabled={loading}
            aria-pressed={role === 'admin'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            ADMIN
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="input-group">
            <div className="input-wrapper">
              <span className="input-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                autoComplete="email"
                required
                disabled={loading || isLocked}
                className="input-field"
                maxLength={254}
              />
            </div>
          </div>

          <div className="input-group">
            <div className="input-wrapper">
              <span className="input-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                required
                disabled={loading || isLocked}
                className="input-field"
                maxLength={128}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="login-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="checkbox-input"
              />
              <span className="checkbox-text">Remember me</span>
            </label>
            <button type="button" className="forgot-link">
              Forgot Password?
            </button>
          </div>

          {error && (
            <div className="error-message" role="alert" aria-live="assertive">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-btn"
            disabled={loading || isLocked}
          >
            {loading ? 'LOGGING IN...' : isLocked ? `LOCKED (${remainingLockSecs}s)` : "LET'S GO!"}
          </button>
        </form>
      </div>
      </div>
    </div>
  )
}
