'use client'

type Priority = 'HIGH' | 'MEDIUM' | 'LOW'

type DeadlineItem = {
  day: string
  month: string
  task: string
  priority: Priority
}

const ITEMS: DeadlineItem[] = [
  { day: '26', month: 'April', task: 'Design Dashboard UI',        priority: 'HIGH'   },
  { day: '26', month: 'April', task: 'Voice Narration "2D CARGIL"', priority: 'HIGH'   },
  { day: '27', month: 'April', task: '2 / 4 Storyboard Writing',    priority: 'HIGH'   },
  { day: '29', month: 'April', task: 'AI Prompts Prepare',          priority: 'MEDIUM' },
  { day: '01', month: 'May',   task: 'Design System Update',        priority: 'LOW'    },
]

const PRIORITY_COLOR: Record<Priority, string> = {
  HIGH:   '#ef4444',
  MEDIUM: '#22c55e',
  LOW:    '#22c55e',
}

const PRIORITY_BG: Record<Priority, string> = {
  HIGH:   'rgba(239,68,68,0.15)',
  MEDIUM: 'rgba(34,197,94,0.15)',
  LOW:    'rgba(34,197,94,0.15)',
}

export default function UpcomingDeadlines() {
  return (
    <div className="upcoming-card">
      <div className="upcoming-header">
        <span className="upcoming-title">Upcoming Deadlines</span>
        <span className="upcoming-live">
          <span className="upcoming-live-dot" />
          Live
        </span>
      </div>

      <div className="upcoming-list">
        {ITEMS.map((item, i) => (
          <div key={i} className="upcoming-item">
            <div className="upcoming-date">
              <span className="upcoming-date-day">{item.day}</span>
              <span className="upcoming-date-month">{item.month}</span>
            </div>
            <span className="upcoming-task">{item.task}</span>
            <span
              className="upcoming-priority"
              style={{ color: PRIORITY_COLOR[item.priority], background: PRIORITY_BG[item.priority], border: `1px solid ${PRIORITY_COLOR[item.priority]}` }}
            >
              {item.priority}
            </span>
          </div>
        ))}
      </div>

      <div className="upcoming-footer">
        <span className="upcoming-divider" />
        <span className="upcoming-viewcal">View Calendar &nbsp;→</span>
      </div>
    </div>
  )
}
