'use client'

import { useEffect, useState } from 'react'

interface AttendanceItem {
  dept: string
  pct: number
}

const MOCK: AttendanceItem[] = [
  { dept: 'Sales',   pct: 10 },
  { dept: 'IT',      pct: 60 },
  { dept: 'Dev',     pct: 80 },
  { dept: 'Design',  pct: 90 },
  { dept: 'Finance', pct: 0  },
]

const BAR_MAX = 100
const BAR_H = 80

export default function WeeklyAttendance() {
  const [data, setData] = useState<AttendanceItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/attendance/weekly')
      .then(r => r.json())
      .then(json => { setData(json.attendance); setLoading(false) })
      .catch(() => { setData(MOCK); setLoading(false) })
  }, [])

  return (
    <div className="weekly-att-card">
      {/* Staircase - top right */}
      <div className="section-stairs section-stairs--top-right">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="weekly-att-header">
        <span className="weekly-att-title">Weekly Attendence</span>
        <span className="weekly-att-arrow">→</span>
      </div>

      {loading ? (
        <div className="overview-loading">Loading...</div>
      ) : (
        <div className="weekly-att-bars">
          {data.map(item => (
            <div key={item.dept} className="weekly-att-bar-col">
              <span className="weekly-att-pct">{item.pct}%</span>
              <div className="weekly-att-bar-track">
                <div
                  className="weekly-att-bar-fill"
                  style={{ height: `${(item.pct / BAR_MAX) * BAR_H}px` }}
                ></div>
              </div>
              <span className="weekly-att-dept">{item.dept}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
