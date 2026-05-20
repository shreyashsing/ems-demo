import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function getBearerHeader(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  return token ? `Bearer ${token}` : null
}

export async function POST(request: NextRequest) {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, client_id } = body

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ message: 'Project name is required' }, { status: 400 })
    }

    let backendRes: Response
    try {
      backendRes = await fetch(`${API_URL}/api/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: JSON.stringify({ name: name.trim(), client_id: client_id?.trim() || 'Internal' }),
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const data = await backendRes.json()

    if (!backendRes.ok || !data.success) {
      return NextResponse.json(
        { message: data.message || 'Failed to create project' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({ message: 'Project created', data: data.data }, { status: 201 })
  } catch (err) {
    if (isDev) console.error('[api/projects POST]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}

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
      backendRes = await fetch(`${API_URL}/api/projects?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
      })
    } catch {
      return NextResponse.json({ message: 'Unable to reach server' }, { status: 503 })
    }

    const body = await backendRes.json()

    if (!backendRes.ok || !body.success) {
      return NextResponse.json(
        { message: body.message || 'Failed to fetch projects' },
        { status: backendRes.status }
      )
    }

    return NextResponse.json({
      data: body.data,
      pagination: body.pagination,
    }, { status: 200 })
  } catch (err) {
    if (isDev) console.error('[api/projects GET]', err)
    return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
  }
}
