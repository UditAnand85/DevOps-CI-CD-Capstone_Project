import { useEffect, useState } from 'react'
import { getProfile, getAttendance } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [profileResponse, attendanceResponse] = await Promise.all([getProfile(), getAttendance()])
        setProfile(profileResponse.data)
        setAttendance(attendanceResponse.data || [])
      } catch { /* Keep the dashboard usable if one request fails. */ }
      setLoading(false)
    }
    load()
  }, [])

  const attendedCount = attendance.filter(record => ['present', 'late'].includes(record.status?.toLowerCase())).length
  const totalCount = attendance.length
  const attendancePercent = totalCount ? Math.round((attendedCount / totalCount) * 100) : 0

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {profile?.first_name || user?.username}!</p>
      </div>

      {profile && (
        <div className="profile-card">
          <div className="avatar-circle">{(profile.first_name?.[0] || '?').toUpperCase()}</div>
          <div className="profile-info">
            <h2>{profile.first_name} {profile.last_name}</h2>
            <p>{profile.email}</p>
            <p style={{ marginTop: 4 }}>
              <span className="badge" style={{ background:'rgba(255,255,255,0.08)', color:'var(--accent-dim)', border:'1px solid var(--border)' }}>
                Semester {profile.current_semester}
              </span>
            </p>
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{totalCount}</div>
          <div className="stat-label">Total Classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value" style={{ color: attendancePercent >= 75 ? 'var(--success)' : 'var(--danger)' }}>{attendancePercent}%</div>
          <div className="stat-label">Attendance</div>
        </div>
      </div>
    </div>
  )
}
