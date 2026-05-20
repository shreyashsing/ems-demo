'use client'

import { useState, useEffect } from 'react'

type TaskStatus = 'todo' | 'in_progress' | 'done'
type Period = 'this' | 'last'

interface BackendTask {
  _id: string
  status: TaskStatus
  updatedAt: string
}

interface ChartPoint {
  label: string
  value: number
}

const W = 260
const H = 120
const PAD = { top: 10, right: 10, bottom: 30, left: 52 }
const Y_TICKS: Array<number | string> = [20, 40, 60, 80, '100+']

function toX(i: number, len: number) {
  return PAD.left + (i / (len - 1)) * (W - PAD.left - PAD.right)
}

// Fixed Y scale 0-100, no division-by-zero possible
function toY(v: number) {
  return PAD.top + (1 - v / 100) * (H - PAD.top - PAD.bottom)
}

function buildPoints(tasks: BackendTask[], year: number, month: number): ChartPoint[] {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const monthName = new Date(year, month, 1).toLocaleString('default', { month: 'long' })
  const checkpoints = [1, 7, 14, 21, daysInMonth]
  const total = tasks.length

  return checkpoints.map(day => {
    const cutoff = new Date(year, month, day, 23, 59, 59)
    const value = total === 0 ? 0 : Math.round(
      (tasks.filter(t => t.status === 'done' && new Date(t.updatedAt) <= cutoff).length / total) * 100
    )
    return { label: `${monthName} ${day}`, value }
  })
}

export default function MyProgress() {
  const [tasks, setTasks]     = useState<BackendTask[]>([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod]   = useState<Period>('this')

  useEffect(() => {
    fetch('/api/tasks/my-tasks', { credentials: 'same-origin' })
      .then(r => r.json())
      .then(body => { setTasks(Array.isArray(body.data) ? body.data : []) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Resolve year/month for the selected period
  const now = new Date()
  const thisMonth = now.getMonth()
  const thisYear  = now.getFullYear()
  const chartMonth = period === 'this' ? thisMonth : (thisMonth === 0 ? 11 : thisMonth - 1)
  const chartYear  = period === 'this' ? thisYear  : (thisMonth === 0 ? thisYear - 1 : thisYear)

  // Counts
  const total      = tasks.length
  const done       = tasks.filter(t => t.status === 'done').length
  const inProgress = tasks.filter(t => t.status === 'in_progress').length
  const todo       = tasks.filter(t => t.status === 'todo').length

  const donePct    = total ? Math.round((done / total) * 100)       : 0
  const inProgPct  = total ? Math.round((inProgress / total) * 100) : 0
  const todoPct    = total ? Math.round((todo / total) * 100)        : 0

  // Donut geometry
  const r = 40, cx = 55, cy = 55
  const circ = 2 * Math.PI * r
  const doneArc   = (donePct / 100) * circ
  const inProgArc = (inProgPct / 100) * circ
  // In-progress arc starts right after completed arc
  const inProgStartDeg = -90 + (donePct / 100) * 360

  // Line chart
  const points = buildPoints(tasks, chartYear, chartMonth)
  const hasLine = points.length >= 2
  const linePath = hasLine
    ? points.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i, points.length)},${toY(p.value)}`).join(' ')
    : ''

  // Arrow head at end of line
  let arrowPoints = ''
  if (hasLine) {
    const last  = points[points.length - 1]
    const prev  = points[points.length - 2]
    const lx    = toX(points.length - 1, points.length)
    const ly    = toY(last.value)
    const px    = toX(points.length - 2, points.length)
    const py    = toY(prev.value)
    const angle = Math.atan2(ly - py, lx - px)
    const ARR   = 7
    const ax    = lx - ARR * Math.cos(angle - 0.4)
    const ay    = ly - ARR * Math.sin(angle - 0.4)
    const bx    = lx - ARR * Math.cos(angle + 0.4)
    const by    = ly - ARR * Math.sin(angle + 0.4)
    arrowPoints = `${lx},${ly} ${ax},${ay} ${bx},${by}`
  }

  const periodLabel = period === 'this' ? 'This Month' : 'Last Month'

  return (
    <div className="my-progress-card">
      <div className="section-stairs section-stairs--top-right">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="my-progress-header">
        <span className="my-progress-title">My Progress</span>
        <button
          className="my-progress-period"
          onClick={() => setPeriod(p => p === 'this' ? 'last' : 'this')}
          aria-label="Toggle period"
        >
          {periodLabel} ▾
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '1.5rem', textAlign: 'center', color: '#8faaa8', fontSize: '0.8rem' }}>
          Loading...
        </div>
      ) : (
        <>
          <div className="my-progress-top">
            {/* Donut */}
            <div className="my-progress-donut-wrap">
              <svg width={110} height={110} viewBox="0 0 110 110">
                {/* Background track */}
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1a3535" strokeWidth={14} />

                {/* In-progress arc — drawn first, positioned after completed arc */}
                {inProgPct > 0 && (
                  <circle
                    cx={cx} cy={cy} r={r}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={14}
                    strokeDasharray={`${inProgArc} ${circ - inProgArc}`}
                    strokeLinecap="butt"
                    transform={`rotate(${inProgStartDeg} ${cx} ${cy})`}
                  />
                )}

                {/* Completed arc — drawn on top, starts at top */}
                {donePct > 0 && (
                  <circle
                    cx={cx} cy={cy} r={r}
                    fill="none"
                    stroke="#0ea5e9"
                    strokeWidth={14}
                    strokeDasharray={`${doneArc} ${circ - doneArc}`}
                    strokeLinecap="butt"
                    transform={`rotate(-90 ${cx} ${cy})`}
                  />
                )}

                <text x={cx} y={51} textAnchor="middle" fontSize={14} fontWeight={900} fill="#fff" fontFamily="monospace">
                  {donePct}%
                </text>
                <text x={cx} y={64} textAnchor="middle" fontSize={8} fill="#8faaa8">Completed</text>
              </svg>

              <div className="my-progress-legend">
                <div className="my-progress-legend-item">
                  <span className="my-progress-legend-dot" style={{ background: '#0ea5e9' }} />
                  Completed ({donePct}%)
                </div>
                <div className="my-progress-legend-item">
                  <span className="my-progress-legend-dot" style={{ background: '#38bdf8' }} />
                  In Progress ({inProgPct}%)
                </div>
                <div className="my-progress-legend-item">
                  <span className="my-progress-legend-dot" style={{ background: '#1a3535' }} />
                  To Do ({todoPct}%)
                </div>
              </div>
            </div>
          </div>

          {/* Line chart — completion % over the selected month */}
          <div className="my-progress-chart">
            <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ display: 'block' }}>
              {/* Y axis */}
              <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={H - PAD.bottom} stroke="#2a4a48" strokeWidth={1} />
              {/* X axis */}
              <line x1={PAD.left} y1={H - PAD.bottom} x2={W - PAD.right} y2={H - PAD.bottom} stroke="#2a4a48" strokeWidth={1} />

              {Y_TICKS.map((v, i) => {
                const numV = i === Y_TICKS.length - 1 ? 100 : Number(v)
                return (
                  <g key={v}>
                    <line x1={PAD.left} y1={toY(numV)} x2={W - PAD.right} y2={toY(numV)} stroke="#1b3838" strokeWidth={1} />
                    <text x={PAD.left - 4} y={toY(numV) + 3} textAnchor="end" fontSize={7} fill="#4a7a78">{v}</text>
                  </g>
                )
              })}

              {points.map((p, i) => (
                <text
                  key={i}
                  x={toX(i, points.length)}
                  y={H - PAD.bottom + 12}
                  textAnchor="middle"
                  fontSize={7}
                  fill="#4a7a78"
                >
                  {p.label}
                </text>
              ))}

              {hasLine && (
                <>
                  <path d={linePath} fill="none" stroke="#38bdf8" strokeWidth={1.5} />
                  {arrowPoints && <polygon points={arrowPoints} fill="#38bdf8" />}
                </>
              )}

              {/* Y-axis label */}
              <text
                x={10}
                y={(PAD.top + H - PAD.bottom) / 2}
                textAnchor="middle"
                fontSize={7}
                fill="#4a7a78"
                transform={`rotate(-90, 10, ${(PAD.top + H - PAD.bottom) / 2})`}
              >
                Completion Percentage
              </text>
            </svg>
          </div>
        </>
      )}
    </div>
  )
}
