'use client'

import { useEffect, useState } from 'react'

interface FeedItem {
  id: string
  type: 'task_complete' | 'project_created' | 'task_progress' | 'comment' | 'document'
  text: string
  by: string
  byColor: string
  time: string
}

const MOCK_FEED: FeedItem[] = [
  { id: '1', type: 'task_complete',   text: 'Task "Story Boarding 2 / 4" Completed By',           by: 'You',            byColor: '#4dd9c0', time: '24 Mins Ago' },
  { id: '2', type: 'task_progress',   text: 'Task "Backend Of Admin Portal" 50% Completed By',     by: 'You',            byColor: '#4dd9c0', time: '3 Hrs Ago'   },
  { id: '3', type: 'project_created', text: 'New Project "Client Portal Redesign" Assigned By',    by: 'Admin',          byColor: '#4dd9c0', time: '2 Days Ago'  },
  { id: '4', type: 'comment',         text: 'Comment added on "Internal Tools" task By',           by: 'Ajay',           byColor: '#4dd9c0', time: '5 Hrs Ago'   },
  { id: '5', type: 'document',        text: 'Task "Client Tracker" Workflow Document Reviewed By', by: 'You',            byColor: '#4dd9c0', time: '1 Day Ago'   },
]

const TYPE_ICON: Record<FeedItem['type'], string> = {
  task_complete:   '✓',
  project_created: '□',
  task_progress:   '✓',
  comment:         '💬',
  document:        '✓',
}

export default function SystemFeed() {
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/feed')
      .then(r => r.json())
      .then(json => { setFeed(json.feed); setLoading(false) })
      .catch(() => { setFeed(MOCK_FEED); setLoading(false) })
  }, [])

  return (
    <div className="system-feed-card">
      {/* Staircase - top right */}
      <div className="section-stairs section-stairs--top-right">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="system-feed-header">
        <span className="system-feed-title">Activity Feed</span>
        <span className="system-feed-live">
          <span className="system-feed-dot"></span>
          Live
        </span>
      </div>

      {loading ? (
        <div className="overview-loading">Loading...</div>
      ) : (
        <div className="system-feed-list">
          {feed.map(item => (
            <div key={item.id} className="system-feed-item">
              <span className="system-feed-icon">{TYPE_ICON[item.type]}</span>
              <div className="system-feed-content">
                <p className="system-feed-text">
                  {item.text}{' '}
                  <span className="system-feed-by" style={{ color: item.byColor }}>{item.by}</span>
                </p>
                <span className="system-feed-time">{item.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
