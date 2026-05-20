import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const ALLOWED_STATUSES = ['todo', 'in_progress', 'done'] as const
type TaskStatus = typeof ALLOWED_STATUSES[number]

async function getBearerHeader(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  return token ? `Bearer ${token}` : null
}

// Employee: update only their own task status
export async function PATCH(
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
    const { status } = body as { status: TaskStatus }

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}` },
        { status: 400 }
      )
    }

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/tasks/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: JSON.stringify({ status }),
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to update status' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Status updated', data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/tasks/[id]/status PATCH]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
