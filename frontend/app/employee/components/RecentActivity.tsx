'use client'

type ActivityItem = {
  icon: 'check' | 'bell'
  text: string
  time: string
}

const ITEMS: ActivityItem[] = [
  { icon: 'check', text: 'You Marked First "Two Storyboard Update" As Completed', time: '5 Hrs Ago' },
  { icon: 'check', text: 'You Updated "Client Tracker UI/UX" To In Progress',      time: '12 Hrs Ago' },
  { icon: 'bell',  text: 'New Task Assigned: "Create UI/UX For Client Tracker Portal"', time: '2 Days Ago' },
  { icon: 'bell',  text: 'New Task Assigned: "Complete Storyboarding Of First 2 Module"', time: '3 Days Ago' },
]

export default function RecentActivity() {
  return (
    <div className="recent-act-card">
      <div className="section-stairs section-stairs--bottom-left">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="recent-act-header">
        <span className="recent-act-title">Recent Activity</span>
      </div>

      <div className="recent-act-list">
        {ITEMS.map((item, i) => (
          <div key={i} className="recent-act-item">
            <span className="recent-act-icon">
              {item.icon === 'check' ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1" y="1" width="12" height="12" rx="2" stroke="#4ade80" strokeWidth="1.5" />
                  <path d="M3.5 7l2.5 2.5 4.5-4.5" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1.5a4 4 0 0 1 4 4v2.5l1 1.5H2l1-1.5V5.5a4 4 0 0 1 4-4z" stroke="#8faaa8" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M5.5 11.5a1.5 1.5 0 0 0 3 0" stroke="#8faaa8" strokeWidth="1.5" />
                </svg>
              )}
            </span>
            <span className="recent-act-text">{item.text}</span>
            <span className="recent-act-time">{item.time}</span>
          </div>
        ))}
      </div>

      <div className="recent-act-footer">
        <span className="recent-act-divider" />
        <span className="recent-act-viewall">View All Activity &nbsp;→</span>
      </div>
    </div>
  )
}
