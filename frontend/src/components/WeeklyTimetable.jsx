import { useRef } from 'react'
import './WeeklyTimetable.css'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const PERIODS = [
  { start: '09:00', end: '10:00', label: '9:00 – 10:00 AM' },
  { start: '10:00', end: '11:00', label: '10:00 – 11:00 AM' },
  { start: '11:00', end: '12:00', label: '11:00 AM – 12:00 PM' },
  { start: '13:30', end: '14:30', label: '1:30 – 2:30 PM' },
  { start: '14:30', end: '15:30', label: '2:30 – 3:30 PM' },
  { start: '15:30', end: '16:00', label: '3:30 – 4:00 PM' },
]

function timeKey(time) {
  return String(time || '').slice(0, 5)
}

export default function WeeklyTimetable({ entries = [], audience = 'student' }) {
  const scrollRef = useRef(null)
  const slotsByDayAndTime = new Map()
  for (const entry of entries) {
    const key = `${entry.day_of_week}-${timeKey(entry.start_time)}`
    const daySlots = slotsByDayAndTime.get(key) || []
    daySlots.push(entry)
    slotsByDayAndTime.set(key, daySlots)
  }

  function scrollDays(direction) {
    scrollRef.current?.scrollBy({ left: direction * 320, behavior: 'smooth' })
  }

  return (
    <section className="weekly-timetable card" aria-label="Weekly timetable">
      <div className="weekly-timetable-toolbar">
        <span>Monday – Sunday</span>
        <div className="weekly-timetable-arrows">
          <button type="button" className="btn btn-outline" aria-label="Scroll to earlier days" onClick={() => scrollDays(-1)}>←</button>
          <button type="button" className="btn btn-outline" aria-label="Scroll to later days" onClick={() => scrollDays(1)}>→</button>
        </div>
      </div>
      <div className="weekly-timetable-scroll" ref={scrollRef}>
        <table className="weekly-timetable-table">
          <thead><tr><th scope="col">Time</th>{DAYS.map(day => <th scope="col" key={day}>{day}</th>)}</tr></thead>
          <tbody>
            {PERIODS.slice(0, 3).map(period => (
              <tr key={period.start}>
                <th scope="row">{period.label}</th>
                {DAYS.map(day => <td key={day}>
                  {(slotsByDayAndTime.get(`${day}-${period.start}`) || []).map(slot => (
                    <article className="weekly-class" key={slot.timetable_id}>
                      <strong>{slot.course_name}</strong>
                      {audience === 'teacher' && <span>{slot.semester_name || `Semester ${slot.semester_id}`}</span>}
                      {slot.room_number && <span>Room {slot.room_number}</span>}
                    </article>
                  ))}
                </td>)}
              </tr>
            ))}
            <tr className="weekly-timetable-break">
              <th scope="row">12:00 – 1:30 PM</th>
              <td colSpan={DAYS.length}>Lunch break</td>
            </tr>
            {PERIODS.slice(3).map(period => (
              <tr key={period.start}>
                <th scope="row">{period.label}</th>
                {DAYS.map(day => <td key={day}>
                  {(slotsByDayAndTime.get(`${day}-${period.start}`) || []).map(slot => (
                    <article className="weekly-class" key={slot.timetable_id}>
                      <strong>{slot.course_name}</strong>
                      {audience === 'teacher' && <span>{slot.semester_name || `Semester ${slot.semester_id}`}</span>}
                      {slot.room_number && <span>Room {slot.room_number}</span>}
                    </article>
                  ))}
                </td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
