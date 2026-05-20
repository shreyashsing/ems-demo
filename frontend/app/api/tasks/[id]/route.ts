import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function getBearerHeader(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  return token ? `Bearer ${token}` : null
}

// Admin: get single task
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
      backendRes = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to fetch task' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/tasks/[id] GET]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}

// Admin: update full task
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
    const { title, description, status, assigned_to, project_id } = body

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ message: 'Task title is required' }, { status: 400 })
    }

    const ALLOWED_STATUSES = ['todo', 'in_progress', 'done'] as const
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ message: 'Invalid status value' }, { status: 400 })
    }

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description?.trim() || '',
          status,
          assigned_to,
          project_id,
        }),
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to update task' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Task updated', data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/tasks/[id] PUT]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}

// Admin: delete task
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
      backendRes = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to delete task' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Task deleted' }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/tasks/[id] DELETE]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
