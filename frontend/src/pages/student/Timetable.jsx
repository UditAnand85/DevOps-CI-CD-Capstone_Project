import { useEffect, useState } from 'react'
import { getTimetable } from '../../api'
import WeeklyTimetable from '../../components/WeeklyTimetable'

export default function Timetable() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getTimetable()
      .then(response => setEntries(response.data || []))
      .catch(() => setError('Could not load your timetable. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Timetable</h1>
        <p>Your semester schedule, Monday to Sunday</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {!error && entries.length === 0 && <div className="alert">No classes are scheduled for your semester yet.</div>}
      {!error && <WeeklyTimetable entries={entries} audience="student" />}
    </div>
  )
}
