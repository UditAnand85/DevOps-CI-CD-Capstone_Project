import { useEffect, useMemo, useState } from 'react'
import { getAttendance } from '../../api'

function formatDate(value) {
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Attendance() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    getAttendance()
      .then(response => setRecords(response.data || []))
      .catch(() => setError('Could not load attendance. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  const courseSummaries = useMemo(() => {
    const grouped = new Map()
    for (const record of records) {
      const summary = grouped.get(record.course_id) || { course_id: record.course_id, course_name: record.course_name, total: 0, present: 0, absent: 0, late: 0 }
      summary.total++
      if (record.status === 'present') summary.present++
      if (record.status === 'absent') summary.absent++
      if (record.status === 'late') summary.late++
      grouped.set(record.course_id, summary)
    }
    return [...grouped.values()].sort((a, b) => a.course_name.localeCompare(b.course_name))
  }, [records])

  const presentCount = records.filter(record => record.status === 'present').length
  const absentCount = records.filter(record => record.status === 'absent').length
  const lateCount = records.filter(record => record.status === 'late').length
  const attendedCount = presentCount + lateCount
  const attendancePercent = records.length ? Math.round((attendedCount / records.length) * 100) : 0
  const filteredRecords = filter === 'all' ? records : records.filter(record => record.status === filter)

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <p>Your recorded classes and attendance by course</p>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
        <div className="stat-card"><div className="stat-value">{records.length}</div><div className="stat-label">Classes Recorded</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: 'var(--success)' }}>{presentCount}</div><div className="stat-label">Present</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: 'var(--danger)' }}>{absentCount}</div><div className="stat-label">Absent</div></div>
        <div className="stat-card"><div className="stat-value">{lateCount}</div><div className="stat-label">Late</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: attendancePercent >= 75 ? 'var(--success)' : 'var(--danger)' }}>{attendancePercent}%</div><div className="stat-label">Attendance</div></div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-title">Attendance by Course</div>
        {courseSummaries.length === 0 ? <div className="empty-state"><p>No classes have attendance recorded yet.</p></div> : (
          <div className="table-wrapper"><table>
            <thead><tr><th>Course</th><th>Classes recorded</th><th>Present</th><th>Absent</th><th>Late</th><th>Attendance</th></tr></thead>
            <tbody>{courseSummaries.map(course => {
              const percent = Math.round(((course.present + course.late) / course.total) * 100)
              return <tr key={course.course_id}>
                <td>{course.course_name}</td>
                <td>{course.total}</td>
                <td>{course.present}</td>
                <td>{course.absent}</td>
                <td>{course.late}</td>
                <td>{percent}%</td>
              </tr>
            })}</tbody>
          </table></div>
        )}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom: 0 }}>Attendance Log</span>
          <div className="toolbar-spacer" />
          {[['all', 'All'], ['present', 'Present'], ['absent', 'Absent'], ['late', 'Late']].map(([value, label]) => (
            <button key={value} className={`btn btn-sm ${filter === value ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(value)}>{label}</button>
          ))}
        </div>
        {filteredRecords.length === 0 ? <div className="empty-state"><p>No attendance records found.</p></div> : (
          <div className="table-wrapper"><table>
            <thead><tr><th>Date</th><th>Course</th><th>Status</th></tr></thead>
            <tbody>{filteredRecords.map(record => <tr key={record.attendance_id}>
              <td>{formatDate(record.date)}</td>
              <td>{record.course_name}</td>
              <td><span className={`badge badge-${record.status}`}>{record.status}</span></td>
            </tr>)}</tbody>
          </table></div>
        )}
      </div>
    </div>
  )
}
