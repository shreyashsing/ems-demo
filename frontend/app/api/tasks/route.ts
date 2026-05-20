import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function getBearerHeader(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  return token ? `Bearer ${token}` : null
}

// Admin: list all tasks (paginated)
export async function GET(request: NextRequest) {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = searchParams.get('page') || '1'
    const limit = searchParams.get('limit') || '10'

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/tasks?page=${page}&limit=${limit}`, {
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
        { message: data.message || 'Failed to fetch tasks' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ data: data.data, total: data.total, page: data.page, totalPages: data.totalPages }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/tasks GET]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}

// Admin: create task
export async function POST(request: NextRequest) {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title, description, assigned_to, project_id } = body

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ message: 'Task title is required' }, { status: 400 })
    }

    if (!assigned_to || typeof assigned_to !== 'string') {
      return NextResponse.json({ message: 'Assigned employee is required' }, { status: 400 })
    }

    if (!project_id || typeof project_id !== 'string') {
      return NextResponse.json({ message: 'Project is required' }, { status: 400 })
    }

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description?.trim() || '',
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
        { message: data.message || 'Failed to create task' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Task created', data: data.data }, { status: 201 })
  } catch (err) {
    if (isDev) console.error('[api/tasks POST]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
