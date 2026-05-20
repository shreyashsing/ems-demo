const API_BASE = ''

type LoginPayload = {
  email: string
  password: string
  requestedRole: 'employee' | 'admin'
  rememberMe: boolean
}

type LoginResponse = {
  user: {
    id: string
    name: string
    role: 'employee' | 'admin'
  }
}

export async function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err = new Error(body?.message ?? 'Invalid credentials') as Error & { status: number }
    err.status = res.status
    throw err
  }

  return res.json()
}
