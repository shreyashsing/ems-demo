'use client'

import { useEffect, useState } from 'react'

interface Project {
  id: string
  icon: string
  name: string
  progress: number
  tasks: string
  dueDate: string
  status: 'ON TRACK' | 'AT RISK' | 'OVERDUE'
}

const MOCK_PROJECTS: Project[] = [
  { id: '1', icon: '⊕', name: 'Cargil 2D Animation',      progress: 20, tasks: '20 / 100', dueDate: '22 May, 2026',   status: 'ON TRACK' },
  { id: '2', icon: '□', name: 'Safety Wristband Software', progress: 5,  tasks: '5 / 100',  dueDate: '17 July, 2026',  status: 'ON TRACK' },
  { id: '3', icon: '⚙', name: 'Internal Tools',            progress: 65, tasks: '65 / 100', dueDate: '07 May, 2026',   status: 'AT RISK'  },
  { id: '4', icon: '◫', name: 'Marketing Outreach',        progress: 15, tasks: '15 / 100', dueDate: '30 April, 2026', status: 'AT RISK'  },
  { id: '5', icon: '👤', name: 'Client Portal',             progress: 80, tasks: '80 / 100', dueDate: '26 April, 2026', status: 'OVERDUE'  },
]

const STATUS_COLOR: Record<Project['status'], string> = {
  'ON TRACK': '#4ade80',
  'AT RISK':  '#f59e0b',
  'OVERDUE':  '#ef4444',
}

export default function ProjectsTable() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/projects/list')
      .then(r => r.json())
      .then(json => { setProjects(json.projects); setLoading(false) })
      .catch(() => { setProjects(MOCK_PROJECTS); setLoading(false) })
  }, [])

  return (
    <div className="projects-table-card">
      {/* Staircase - bottom left */}
      <div className="projects-stairs">
        <div className="projects-stair-step"></div>
        <div className="projects-stair-step"></div>
        <div className="projects-stair-step"></div>
        <div className="projects-stair-step"></div>
      </div>

      <div className="projects-table-header">
        <span className="projects-table-title">Operation Overview</span>
        <span className="projects-table-viewall">View All &nbsp;→</span>
      </div>

      {loading ? (
        <div className="overview-loading">Loading...</div>
      ) : (
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <table className="projects-table">
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Progress</th>
              <th>Tasks</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(p => (
              <tr key={p.id}>
                <td>
                  <span className="projects-table-icon">{p.icon}</span>
                  {p.name}
                </td>
                <td>
                  <div className="progress-cell">
                    <div className="progress-bar-track">
                      <div className="progress-bar-fill" style={{ width: `${p.progress}%` }}></div>
                    </div>
                    <span className="progress-pct">{p.progress}%</span>
                  </div>
                </td>
                <td>{p.tasks}</td>
                <td>{p.dueDate}</td>
                <td>
                  <span className="projects-table-status" style={{ color: STATUS_COLOR[p.status] }}>
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  )
}
