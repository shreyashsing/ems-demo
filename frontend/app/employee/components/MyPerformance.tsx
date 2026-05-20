'use client'

import { useEffect, useState } from 'react'

interface PerformanceData {
  rank: string
  name: string
  tasks: string
  completionPct: number
  trend: number[]
}

const MOCK: PerformanceData = {
  rank: '—',
  name: 'You',
  tasks: '5 / 9 Tasks',
  completionPct: 55.6,
  trend: [3, 4, 4, 5, 5, 6, 5],
}

function MiniSparkline({ values }: { values: number[] }) {
  const w = 70, h = 28
  const min = Math.min(...values)
  const max = Math.max(...values)
  const px = (i: number) => (i / (values.length - 1)) * w
  const py = (v: number) => h - ((v - min) / (max - min || 1)) * (h - 6) - 3
  const points = values.map((v, i) => `${px(i)},${py(v)}`).join(' ')
  const lastX = px(values.length - 1)
  const lastY = py(values[values.length - 1])

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={points} fill="none" stroke="#4ade80" strokeWidth={1.5} />
      <circle cx={lastX} cy={lastY} r={3} fill="#4ade80" />
    </svg>
  )
}

export default function MyPerformance() {
  const [data, setData] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/employees/top')
      .then(r => r.json())
      .then(json => {
        const me = json.employees?.[0] ?? null
        setData(me ? { rank: me.rank, name: 'You', tasks: me.tasks, completionPct: me.completionPct, trend: me.trend } : MOCK)
        setLoading(false)
      })
      .catch(() => { setData(MOCK); setLoading(false) })
  }, [])

  const perf = data ?? MOCK

  return (
    <div className="top-emp-card">
      {/* Outer staircase - bottom left */}
      <div className="top-emp-outer-stairs">
        <div className="top-emp-outer-stair-step"></div>
        <div className="top-emp-outer-stair-step"></div>
        <div className="top-emp-outer-stair-step"></div>
        <div className="top-emp-outer-stair-step"></div>
      </div>

      <div className="top-emp-inner">
        <div className="top-emp-header">
          <span className="top-emp-title">My Performance</span>
        </div>

        {loading ? (
          <div className="overview-loading" style={{ color: '#8faaa8' }}>Loading...</div>
        ) : (
          <div className="top-emp-list">
            <div className="top-emp-item">
              <span className="top-emp-rank">{perf.rank}</span>
              <div className="top-emp-avatar">
                <span className="top-emp-avatar-placeholder">👤</span>
              </div>
              <div className="top-emp-info">
                <span className="top-emp-name">{perf.name}</span>
                <span className="top-emp-tasks">{perf.tasks}</span>
                <MiniSparkline values={perf.trend} />
                <span className="top-emp-pct">{perf.completionPct}%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
