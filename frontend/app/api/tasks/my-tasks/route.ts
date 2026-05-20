import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function getBearerHeader(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  return token ? `Bearer ${token}` : null
}

// Employee: get own assigned tasks
export async function GET() {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/tasks/my-tasks`, {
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

    return NextResponse.json({ data: data.data }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/tasks/my-tasks GET]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
