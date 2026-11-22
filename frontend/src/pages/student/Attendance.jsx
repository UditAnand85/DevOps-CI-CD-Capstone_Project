import { useEffect, useState } from 'react'
import { getAttendance } from '../../api'

export default function Attendance() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [filter, setFilter]   = useState('All')

  useEffect(() => {
    getAttendance()
      .then(res => setRecords(res.data || []))
      .catch(() => setError('Failed to load attendance. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  const presentCount = records.filter(r => r.status === 'Present').length
  const absentCount  = records.filter(r => r.status === 'Absent').length
  const lateCount    = records.filter(r => r.status === 'Late').length
  const pct = records.length ? Math.round((presentCount / records.length) * 100) : 0

  const filtered = filter === 'All' ? records : records.filter(r => r.status === filter)

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <p>Your attendance record across all courses</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Summary row */}
      <div className="stats-grid" style={{ gridTemplateColumns:'repeat(4, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-value">{records.length}</div>
          <div className="stat-label">Total Classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value" style={{ color:'var(--success)' }}>{presentCount}</div>
          <div className="stat-label">Present</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-value" style={{ color:'var(--danger)' }}>{absentCount}</div>
          <div className="stat-label">Absent</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-value" style={{ color: pct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{pct}%</div>
          <div className="stat-label">Attendance %</div>
        </div>
      </div>

      {pct < 75 && records.length > 0 && (
        <div className="alert alert-error">
          ⚠️ Your attendance is below 75%. Please attend more classes.
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom:0 }}>Attendance Log</span>
          <div className="toolbar-spacer" />
          {['All','Present','Absent','Late'].map(f => (
            <button
              key={f}
              id={`filter-${f.toLowerCase()}`}
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>No attendance records found.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Course</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.attendance_id}>
                    <td>{new Date(r.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</td>
                    <td>{r.course_name || r.course_id}</td>
                    <td>
                      <span className={`badge badge-${r.status?.toLowerCase()}`}>{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
