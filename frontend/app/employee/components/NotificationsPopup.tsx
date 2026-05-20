'use client'

import { useEffect, useRef, useState } from 'react'

type Tab = 'all' | 'unread' | 'mentions'

interface NotifItem {
  id: string
  text: string
  actor: string
  time: string
  dot: 'green' | 'red' | 'teal'
  isUnread: boolean
  isMention: boolean
}

const MOCK: NotifItem[] = [
  { id: '1',  text: 'Task "Story Boarding 2 / 4" Assigned To You By',      actor: 'Admin',    time: '8PM',       dot: 'green', isUnread: true,  isMention: false },
  { id: '2',  text: 'Task "Backend Of Admin Portal" Due Tomorrow',          actor: '',         time: '7:45PM',    dot: 'green', isUnread: true,  isMention: false },
  { id: '3',  text: 'New Comment On Task "Client Tracker" By',              actor: 'Ajay',     time: '6PM',       dot: 'green', isUnread: true,  isMention: false },
  { id: '4',  text: 'You Were Mentioned In Project "Internal Tools" By',    actor: 'Admin',    time: '4PM',       dot: 'teal',  isUnread: true,  isMention: true  },
  { id: '5',  text: 'Task "Client Tracker" Workflow Document Reviewed By',  actor: 'Admin',    time: '1PM',       dot: 'green', isUnread: false, isMention: false },
  { id: '6',  text: 'Task "2D Cargil Animation Video" Is On Overdue.',      actor: '',         time: '10:52AM',   dot: 'red',   isUnread: false, isMention: false },
  { id: '7',  text: 'Task "Client Tracker" Is On Discussion By',            actor: 'Dev Team', time: '1 Day Ago', dot: 'teal',  isUnread: false, isMention: true  },
  { id: '8',  text: 'Your Daily Log For Yesterday Is Pending.',             actor: '',         time: '1 Day Ago', dot: 'red',   isUnread: false, isMention: false },
  { id: '9',  text: 'New Project "Client Portal Redesign" Assigned By',     actor: 'Admin',    time: '2 Day Ago', dot: 'green', isUnread: false, isMention: false },
  { id: '10', text: 'You Were Mentioned In "Internal Tools" Discussion By', actor: 'Yash',     time: '2 Day Ago', dot: 'teal',  isUnread: false, isMention: true  },
]

interface NotificationsPopupProps {
  onClose: () => void
}

export default function NotificationsPopup({ onClose }: NotificationsPopupProps) {
  const [tab, setTab] = useState<Tab>('all')
  const [items, setItems] = useState<NotifItem[]>([])
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/notifications')
      .then(r => r.json())
      .then(json => setItems(json.notifications))
      .catch(() => setItems(MOCK))
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose])

  const filtered = items.filter(n => {
    if (tab === 'unread')   return n.isUnread
    if (tab === 'mentions') return n.isMention
    return true
  })

  return (
    <div className="notif-popup-overlay">
      <div className="notif-popup" ref={panelRef}>
        {/* Header */}
        <div className="notif-header">
          <div className="notif-header-left">
            <span className="notif-header-icon">👻</span>
            <span className="notif-header-title">Notifications</span>
          </div>
          <button className="notif-back-btn" onClick={onClose} aria-label="Close">←</button>
        </div>

        {/* Tabs */}
        <div className="notif-tabs">
          {(['all', 'unread', 'mentions'] as Tab[]).map(t => (
            <button
              key={t}
              className={`notif-tab${tab === t ? ' notif-tab--active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="notif-list">
          {filtered.length === 0 ? (
            <div className="notif-empty">No notifications.</div>
          ) : (
            filtered.map(n => (
              <div key={n.id} className="notif-item">
                <p className="notif-item-text">
                  {n.text}{n.actor && <> <span className="notif-item-actor">{n.actor}</span></>}
                </p>
                <div className="notif-item-meta">
                  <span className="notif-item-time">{n.time}</span>
                  <span className={`notif-item-dot notif-item-dot--${n.dot}`}></span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
