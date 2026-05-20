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
      backendRes = await fetch(`${API_URL}/api/projects/${id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: authorization },
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to fetch project' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/projects/[id] GET]', err)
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
    const { name, client_id } = body

    if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
      return NextResponse.json({ message: 'Project name cannot be empty' }, { status: 400 })
    }

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: authorization },
        body: JSON.stringify({
          ...(name !== undefined && { name: name.trim() }),
          ...(client_id !== undefined && { client_id: client_id.trim() || 'Internal' }),
        }),
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to update project' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Project updated', data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/projects/[id] PUT]', err)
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
      backendRes = await fetch(`${API_URL}/api/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: authorization },
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to delete project' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Project deleted' }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/projects/[id] DELETE]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
