import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function getBearerHeader(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  return token ? `Bearer ${token}` : null
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/users/${id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: authorization },
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to fetch employee' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/users/[id] GET]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { name, email } = body

    if (!name && !email) {
      return NextResponse.json({ message: 'At least one field (name or email) is required' }, { status: 400 })
    }

    const payload: Record<string, string> = {}
    if (name && typeof name === 'string' && name.trim()) payload.name = name.trim()
    if (email && typeof email === 'string' && email.trim()) payload.email = email.trim()

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: authorization },
        body: JSON.stringify(payload),
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to update employee' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Employee updated', data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/users/[id] PUT]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/users/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: authorization },
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to delete employee' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Employee deleted' }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/users/[id] DELETE]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
