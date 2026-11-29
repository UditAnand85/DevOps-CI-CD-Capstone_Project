import { useEffect, useState } from 'react'
import { teacherGetTimetable } from '../../api'
import WeeklyTimetable from '../../components/WeeklyTimetable'

export default function TeacherTimetable() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    teacherGetTimetable()
      .then(response => setEntries(response.data || []))
      .catch(() => setError('Could not load your teaching timetable. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>My Teaching Timetable</h1>
        <p>Your assigned courses, class times, rooms, and semesters</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {!error && entries.length === 0 && <div className="alert">No classes are assigned to your timetable yet.</div>}
      {!error && <WeeklyTimetable entries={entries} audience="teacher" />}
    </div>
  )
}
