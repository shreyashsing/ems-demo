interface Stat {
  label: string
  value: string | number
  subtitle: string
}

const STATS: Stat[] = [
  {
    label: 'TOTAL\nTASKS',
    value: 5,
    subtitle: 'Assigned to you',
  },
  {
    label: 'ON\nGOING',
    value: 2,
    subtitle: 'Tasks in Progress',
  },
  {
    label: 'COMPLETED',
    value: 1,
    subtitle: 'Tasks Completed',
  },
  {
    label: 'OVERDUE\nTASKS',
    value: 3,
    subtitle: 'Tasks overdue',
  },
  {
    label: 'PENDING',
    value: 4,
    subtitle: 'Tasks Pending',
  },
]

export default function StatsBar() {
  return (
    <div className="stats-bar">
      {/* Staircase decoration - bottom left */}
      <div className="stats-bar-stairs stats-bar-stairs--bottom-left">
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
      </div>

      {/* Staircase decoration - top right */}
      <div className="stats-bar-stairs stats-bar-stairs--top-right">
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
      </div>

      {STATS.map((stat) => (
        <div key={stat.label} className="stats-card">
          <div className="stats-card-inner">
            <div className="stats-card-bracket stats-card-bracket--tl" />
            <div className="stats-card-bracket stats-card-bracket--br" />
            <span className="stats-card-label">{stat.label}</span>
            <span className="stats-card-value">{stat.value}</span>
            <span className="stats-card-subtitle">{stat.subtitle}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
