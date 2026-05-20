'use client'

import { useState } from 'react'

const MOODS = ['😞', '😕', '😐', '🙂', '😊']

export default function DailyCheckIn() {
  const [mood, setMood] = useState<number | null>(null)
  const [note, setNote] = useState('')

  return (
    <div className="checkin-card">
      <div className="section-stairs section-stairs--top-right">
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
        <div className="section-stair-step"></div>
      </div>

      <div className="checkin-header">
        <span className="checkin-title">Daily Check-In</span>
        <span className="checkin-action">Mark Check-In</span>
      </div>

      <div className="checkin-quote">
        <p>"Consistency Is The Key To Progress."</p>
        <p>How Was Your Day?</p>
      </div>

      <div className="checkin-moods">
        {MOODS.map((emoji, i) => (
          <button
            key={i}
            className={`checkin-mood-btn${mood === i ? ' checkin-mood-btn--active' : ''}`}
            onClick={() => setMood(i)}
          >
            {emoji}
          </button>
        ))}
      </div>

      <div className="checkin-note-row">
        <input
          className="checkin-note"
          type="text"
          placeholder="Share Your Notes For Today...."
          value={note}
          onChange={e => setNote(e.target.value)}
        />
        <button className="checkin-submit">
          Submit<br />Check-In &nbsp;→
        </button>
      </div>
    </div>
  )
}
