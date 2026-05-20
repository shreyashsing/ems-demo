'use client'

import { useEffect, useState } from 'react'

interface TaskOverviewPoint {
  date: string
  completed: number
  inProgress: number
}

const W = 460
const H = 160
const PAD = { top: 16, right: 20, bottom: 40, left: 36 }

function toX(i: number, len: number) {
  return PAD.left + (i / (len - 1)) * (W - PAD.left - PAD.right)
}
function toY(v: number, minY: number, maxY: number) {
  return PAD.top + (1 - (v - minY) / (maxY - minY)) * (H - PAD.top - PAD.bottom)
}
function buildPath(data: TaskOverviewPoint[], key: 'completed' | 'inProgress', minY: number, maxY: number) {
  return data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i, data.length)},${toY(d[key], minY, maxY)}`).join(' ')
}

export default function OperationOverview() {
  const [data, setData] = useState<TaskOverviewPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/tasks/overview')
      .then(r => r.json())
      .then(json => { setData(json.overview); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const allValues = data.flatMap(d => [d.completed, d.inProgress])
  const minY = 0
  // Ensure maxY is never 0 (would cause division-by-zero in toY)
  const maxY = Math.max(10, allValues.length ? Math.ceil(Math.max(...allValues) / 10) * 10 : 30)
  // Deduplicate ticks and drop any that exceed the range
  const yTicks = [...new Set([10, 20, maxY])].filter(v => v <= maxY)

  const chartBottom = H - PAD.bottom
  const chartRight = W - PAD.right

  return (
    <div className="overview-card">
      <div className="section-stairs section-stairs--bottom-left">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="overview-header">
        <span className="overview-title">Operation Overview</span>
        <span className="overview-period">This Month &nbsp;→</span>
      </div>

      <div className="overview-chart">
        {loading ? (
          <div className="overview-loading">Loading...</div>
        ) : data.length < 2 ? (
          <div className="overview-loading" style={{ color: '#8faaa8', fontSize: '0.8rem' }}>
            Not enough data yet.
          </div>
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ display: 'block' }}>
            {/* Y axis line */}
            <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={chartBottom} stroke="#4a7a78" strokeWidth={1} />
            {/* X axis line */}
            <line x1={PAD.left} y1={chartBottom} x2={chartRight} y2={chartBottom} stroke="#4a7a78" strokeWidth={1} />

            {/* Y axis ticks + horizontal grid lines */}
            {yTicks.map(v => (
              <g key={v}>
                <line x1={PAD.left} y1={toY(v, minY, maxY)} x2={chartRight} y2={toY(v, minY, maxY)} stroke="#1b3838" strokeWidth={1} strokeDasharray="0" />
                <text x={PAD.left - 6} y={toY(v, minY, maxY) + 4} textAnchor="end" fontSize={9} fill="#8faaa8">{v}</text>
              </g>
            ))}

            {/* X axis labels */}
            {data.map((d, i) => (
              <text key={i} x={toX(i, data.length)} y={chartBottom + 14} textAnchor="middle" fontSize={9} fill="#8faaa8">{d.date}</text>
            ))}

            {/* inProgress line - white */}
            <path d={buildPath(data, 'inProgress', minY, maxY)} fill="none" stroke="#c8d8d6" strokeWidth={1.5} />
            {/* Arrow head at end of inProgress */}
            {(() => {
              const last = data[data.length - 1]
              const prev = data[data.length - 2]
              const x2 = toX(data.length - 1, data.length)
              const y2 = toY(last.inProgress, minY, maxY)
              const x1 = toX(data.length - 2, data.length)
              const y1 = toY(prev.inProgress, minY, maxY)
              const angle = Math.atan2(y2 - y1, x2 - x1)
              const size = 7
              const ax = x2 - size * Math.cos(angle - 0.4)
              const ay = y2 - size * Math.sin(angle - 0.4)
              const bx = x2 - size * Math.cos(angle + 0.4)
              const by = y2 - size * Math.sin(angle + 0.4)
              return <polygon points={`${x2},${y2} ${ax},${ay} ${bx},${by}`} fill="#c8d8d6" />
            })()}

            {/* completed line - bright green */}
            <path d={buildPath(data, 'completed', minY, maxY)} fill="none" stroke="#4ade80" strokeWidth={2} />
          </svg>
        )}
      </div>

      {/* Legend with bar indicators */}
      <div className="overview-legend">
        <span className="overview-legend-item">
          <span className="overview-legend-bar" style={{ background: '#4ade80' }}></span>
          Completed
        </span>
        <span className="overview-legend-item">
          <span className="overview-legend-bar" style={{ background: '#c8d8d6' }}></span>
          In Progress
        </span>
      </div>
    </div>
  )
}
