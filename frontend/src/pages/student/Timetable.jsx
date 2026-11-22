import { useEffect, useState } from 'react'
import { getTimetable } from '../../api'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Timetable() {
  const [slots, setSlots]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')

  useEffect(() => {
    getTimetable()
      .then(res => setSlots(res.data || []))
      .catch(() => setError('Failed to load timetable. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Timetable</h1>
        <p>Your weekly class schedule</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {!error && slots.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <p>No timetable entries found for your semester.</p>
        </div>
      )}

      <div className="timetable-grid">
        {DAYS.map(day => {
          const daySlots = slots
            .filter(s => s.day_of_week === day)
            .sort((a, b) => a.start_time.localeCompare(b.start_time))

          return (
            <div key={day} className="timetable-day">
              <div className="timetable-day-header">{day}</div>
              <div className="timetable-slots">
                {daySlots.length === 0
                  ? <div className="no-class">No classes</div>
                  : daySlots.map(slot => (
                      <div key={slot.timetable_id} className="timetable-slot">
                        <span className="slot-time">
                          {slot.start_time} – {slot.end_time}
                        </span>
                        <span className="slot-course">
                          {slot.course_name || slot.course_id}
                        </span>
                        <span className="slot-room">Room {slot.room_number}</span>
                      </div>
                    ))
                }
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
