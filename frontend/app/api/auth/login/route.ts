import { NextRequest, NextResponse } from 'next/server'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, requestedRole, rememberMe } = body

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 })
    }

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach auth server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (backendRes.status === 429) {
      return NextResponse.json(
        { message: data.message || 'Too many attempts. Please try again later.' },
        { status: 429 }
      )
    }

    if (!backendRes.ok || !data.success) {
      return NextResponse.json({ message: data.message || 'Invalid credentials' }, { status: 401 })
    }

    const { token, user } = data

    // Role mismatch — never reveal which role the account belongs to
    if (requestedRole && user.role !== requestedRole) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 })
    }

    const res = NextResponse.json(
      { message: 'Login successful', user: { id: user.id, name: user.name, role: user.role } },
      { status: 200 }
    )

    // rememberMe: 30 days; otherwise session-length (1 day matches backend JWT expiry)
    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24

    res.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: !isDev,
      sameSite: 'lax',
      path: '/',
      maxAge,
    })

    return res
  } catch (err) {
    if (isDev) console.error('[auth/login]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
