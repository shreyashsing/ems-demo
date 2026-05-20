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
  { id: '1',  text: 'Task "Story Boarding 2 / 4" Completed By',            actor: 'Abhishek Kundu', time: '8PM',       dot: 'green', isUnread: true,  isMention: false },
  { id: '2',  text: 'New Project "Client Portal Redesign" Created By',      actor: 'Admin',          time: '7:45PM',    dot: 'green', isUnread: true,  isMention: false },
  { id: '3',  text: 'Task "Backend Of Admin Portal" 50% Completed By',      actor: 'Yash',           time: '6PM',       dot: 'green', isUnread: true,  isMention: false },
  { id: '4',  text: 'New "Employee : Binong" Added By',                     actor: 'Abhilash Kundu', time: '4PM',       dot: 'green', isUnread: true,  isMention: false },
  { id: '5',  text: 'Task "Client Tracker" Workflow Document Completed By', actor: 'Shreyash',       time: '1PM',       dot: 'green', isUnread: false, isMention: true  },
  { id: '6',  text: 'Task "Client Tracker" Workflow Document Completed By', actor: 'Shreyash',       time: '10:52AM',   dot: 'green', isUnread: false, isMention: true  },
  { id: '7',  text: 'Task "2D Cargil Animation Video" Is On Overdue.',      actor: '',               time: '1 Day Ago', dot: 'red',   isUnread: false, isMention: false },
  { id: '8',  text: 'Employee Subhankar Is Offline For 5 Continuous Days',  actor: '',               time: '1 Day Ago', dot: 'red',   isUnread: false, isMention: false },
  { id: '9',  text: 'Employee Nitin Is On Leave For Few Days',              actor: '',               time: '2 Day Ago', dot: 'red',   isUnread: false, isMention: false },
  { id: '10', text: 'Task "Client Tracker" Is On Discussion By',            actor: 'Dev Team',       time: '2 Day Ago', dot: 'teal',  isUnread: false, isMention: true  },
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
