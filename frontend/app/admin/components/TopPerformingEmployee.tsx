'use client'

import { useEffect, useState } from 'react'

interface Employee {
  id: string
  rank: string
  name: string
  tasks: string
  completionPct: number
  trend: number[]
  avatar?: string
}

const MOCK: Employee[] = [
  { id: '1', rank: '01', name: 'Ajay Chaturvedi',  tasks: '15 / 18 Tasks', completionPct: 83.3,  trend: [4,6,5,8,7,9,8]  },
  { id: '2', rank: '02', name: 'Abhilash Kundu',   tasks: '11 / 12 Tasks', completionPct: 91.67, trend: [5,7,6,9,8,10,9]  },
  { id: '3', rank: '03', name: 'Abhishek Kundu',   tasks: '5 / 8 Tasks',   completionPct: 62.5,  trend: [6,5,7,5,8,6,7]  },
  { id: '4', rank: '04', name: 'Shreyash',         tasks: '8 / 9 Tasks',   completionPct: 83.3,  trend: [5,6,7,6,8,7,9]  },
]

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

export default function TopPerformingEmployee() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/employees/top')
      .then(r => r.json())
      .then(json => { setEmployees(json.employees); setLoading(false) })
      .catch(() => { setEmployees(MOCK); setLoading(false) })
  }, [])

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
          <span className="top-emp-title">Top Performing Employee</span>
        </div>

        {loading ? (
          <div className="overview-loading" style={{ color: '#8faaa8' }}>Loading...</div>
        ) : (
          <div className="top-emp-list">
            {employees.map(emp => (
              <div key={emp.id} className="top-emp-item">
                <span className="top-emp-rank">{emp.rank}</span>
                <div className="top-emp-avatar">
                  {emp.avatar
                    ? <img src={emp.avatar} alt={emp.name} />
                    : <span className="top-emp-avatar-placeholder">👤</span>
                  }
                </div>
                <div className="top-emp-info">
                  <span className="top-emp-name">{emp.name}</span>
                  <span className="top-emp-tasks">{emp.tasks}</span>
                  <MiniSparkline values={emp.trend} />
                  <span className="top-emp-pct">{emp.completionPct}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
