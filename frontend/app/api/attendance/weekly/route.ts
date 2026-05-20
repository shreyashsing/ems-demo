import { NextResponse } from 'next/server'

const attendance = [
  { dept: 'Sales',   pct: 10 },
  { dept: 'IT',      pct: 60 },
  { dept: 'Dev',     pct: 80 },
  { dept: 'Design',  pct: 90 },
  { dept: 'Finance', pct: 0  },
]

export async function GET() {
  return NextResponse.json({ attendance })
}
