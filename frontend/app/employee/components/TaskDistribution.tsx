'use client'

import { useEffect, useState } from 'react'

interface TaskDistributionData {
  completedPct: number
  inProgressPct: number
  total: number
  completed: number
  inProgress: number
  pending: number
}

function DonutSlice({ pct, color, bg, size = 100 }: { pct: number; color: string; bg: string; size?: number }) {
  const r = 36
  const cx = size / 2
  const cy = size / 2
  const circumference = 2 * Math.PI * r
  const arc = (pct / 100) * circumference

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={bg} strokeWidth={12} />
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={color}
        strokeWidth={12}
        strokeDasharray={`${arc} ${circumference - arc}`}
        strokeLinecap="butt"
        transform={`rotate(-90 ${cx} ${cy})`}
      />
    </svg>
  )
}

export default function TaskDistribution() {
  const [dist, setDist] = useState<TaskDistributionData | null>(null)

  useEffect(() => {
    fetch('/api/tasks/overview')
      .then(r => r.json())
      .then(json => setDist(json.distribution))
      .catch(() => {})
  }, [])

  const completedPct = dist?.completedPct ?? 0
  const inProgressPct = dist?.inProgressPct ?? 0

  return (
    <div className="task-dist-card">
      <div className="task-dist-header">
        <span className="task-dist-title">Task Distribution</span>
      </div>

      <div className="task-dist-charts">
        <div className="task-dist-chart">
          <DonutSlice pct={completedPct} color="#4dd9c0" bg="#0d3535" />
          <span className="task-dist-pct">{completedPct}%</span>
        </div>

        <div className="task-dist-chart">
          <DonutSlice pct={inProgressPct} color="#8faaa8" bg="#0d3535" />
          <span className="task-dist-pct">{inProgressPct}%</span>
        </div>

        <div className="task-dist-legend">
          <div className="task-dist-legend-item">
            <span className="task-dist-legend-dot" style={{ background: '#4dd9c0' }}></span>
            Completed
          </div>
          <div className="task-dist-legend-item">
            <span className="task-dist-legend-dot" style={{ background: '#8faaa8' }}></span>
            In Progress
          </div>
        </div>
      </div>
    </div>
  )
}
