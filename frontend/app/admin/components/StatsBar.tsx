interface Stat {
  label: string
  value: string | number
  delta: string
  deltaPositive: boolean
}

const STATS: Stat[] = [
  {
    label: 'TOTAL TASKS',
    value: 14,
    delta: '+ 18.7% From last month',
    deltaPositive: true,
  },
  {
    label: 'ON GOING',
    value: 10,
    delta: '+ 12.4% From last month',
    deltaPositive: true,
  },
  {
    label: 'IN-PROGRESS',
    value: 3,
    delta: '- 5% From last month',
    deltaPositive: false,
  },
  {
    label: 'OVERDUE TASKS',
    value: 4,
    delta: '+ 4% From last month',
    deltaPositive: false,
  },
  {
    label: 'ACTIVE PROJECTS',
    value: 2,
    delta: '+ 10% From last month',
    deltaPositive: true,
  },
]

export default function StatsBar() {
  return (
    <div className="stats-bar">
      {/* Staircase decoration - top right */}
      <div className="stats-bar-stairs stats-bar-stairs--top-right">
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
      </div>

      {/* Staircase decoration - bottom left */}
      <div className="stats-bar-stairs stats-bar-stairs--bottom-left">
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
        <div className="stair-step"></div>
      </div>

      {STATS.map((stat) => (
        <div key={stat.label} className="stats-card">
          <span className="stats-card-label">{stat.label}</span>
          <span className="stats-card-value">{stat.value}</span>
          <span className={`stats-card-delta${stat.deltaPositive ? ' stats-card-delta--up' : ' stats-card-delta--down'}`}>
            {stat.delta}
          </span>
        </div>
      ))}
    </div>
  )
}
