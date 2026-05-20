import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const isDev = process.env.NODE_ENV === 'development'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function getBearerHeader(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  return token ? `Bearer ${token}` : null
}

function decodeRole(token: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString())
    return payload.role ?? null
  } catch {
    return null
  }
}

const emptyDistribution = {
  overview: [],
  distribution: {
    completedPct: 0, inProgressPct: 0,
    total: 0, completed: 0, inProgress: 0, pending: 0,
  },
}

export async function GET() {
  try {
    const authorization = await getBearerHeader()
    if (!authorization) return NextResponse.json(emptyDistribution)

    const token = authorization.replace('Bearer ', '')
    const role = decodeRole(token)

    // Pick the correct stats endpoint based on role
    const statsEndpoint = role === 'admin'
      ? `${API_URL}/api/stats`
      : `${API_URL}/api/stats/me`

    let statsRes: Response
    try {
      statsRes = await fetch(statsEndpoint, {
        headers: { Authorization: authorization },
        signal: AbortSignal.timeout(5000),
      })
    } catch {
      return NextResponse.json(emptyDistribution)
    }

    if (!statsRes.ok) return NextResponse.json(emptyDistribution)

    const { data } = await statsRes.json()
    const total: number = data.totalTasks ?? 0
    const completed: number = data.completedTasks ?? 0
    const inProgress: number = data.inProgressTasks ?? 0
    const pending: number = data.todoTasks ?? (total - completed - inProgress)

    const distribution = {
      total,
      completed,
      inProgress,
      pending,
      completedPct: total > 0 ? Math.round((completed / total) * 100) : 0,
      inProgressPct: total > 0 ? Math.round((inProgress / total) * 100) : 0,
    }

    let overview: { date: string; completed: number; inProgress: number }[] = []

    const weeklyEndpoint = role === 'admin'
      ? `${API_URL}/api/stats/weekly`
      : `${API_URL}/api/stats/me/weekly`

    try {
      const weeklyRes = await fetch(weeklyEndpoint, {
        headers: { Authorization: authorization },
        signal: AbortSignal.timeout(5000),
      })
      if (weeklyRes.ok) {
        const weeklyBody = await weeklyRes.json()
        overview = Array.isArray(weeklyBody.data) ? weeklyBody.data : []
      }
    } catch { /* fall through with empty overview */ }

    return NextResponse.json({ overview, distribution })
  } catch (err) {
    if (isDev) console.error('[api/tasks/overview GET]', err)
    return NextResponse.json(emptyDistribution)
  }
}
