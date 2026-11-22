import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProfile, getAttendance, getResults } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [profile, setProfile]     = useState(null)
  const [attendance, setAttendance] = useState([])
  const [results, setResults]     = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [pRes, aRes, rRes] = await Promise.all([getProfile(), getAttendance(), getResults()])
        setProfile(pRes.data)
        setAttendance(aRes.data || [])
        setResults(rRes.data || [])
      } catch { /* ignore */ }
      setLoading(false)
    }
    load()
  }, [])

  const presentCount = attendance.filter(a => a.status === 'Present').length
  const totalCount   = attendance.length
  const pct = totalCount ? Math.round((presentCount / totalCount) * 100) : 0

  const avgMarks = results.length
    ? Math.round(results.reduce((s, r) => s + (r.marks_obtained / r.max_marks) * 100, 0) / results.length)
    : 0

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {profile?.first_name || user?.username}!</p>
      </div>

      {profile && (
        <div className="profile-card">
          <div className="avatar-circle">
            {(profile.first_name?.[0] || '?').toUpperCase()}
          </div>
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
          <div className="stat-value" style={{ color: pct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{pct}%</div>
          <div className="stat-label">Attendance</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{results.length}</div>
          <div className="stat-label">Results Filed</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-value">{avgMarks}%</div>
          <div className="stat-label">Average Score</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Quick Access</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px,1fr))', gap:12 }}>
          {[
            { to:'/timetable',  icon:'📅', label:'Timetable'  },
            { to:'/results',    icon:'📊', label:'Results'    },
            { to:'/attendance', icon:'✅', label:'Attendance' },
          ].map(item => (
            <Link
              key={item.to}
              to={item.to}
              style={{
                display:'flex', flexDirection:'column', alignItems:'center',
                gap:8, padding:'20px 12px',
                background:'var(--bg-3)', border:'1px solid var(--border)',
                borderRadius:'var(--radius)', color:'var(--text)',
                transition:'border-color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor='var(--accent-dim)'}
              onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
            >
              <span style={{ fontSize:26 }}>{item.icon}</span>
              <span style={{ fontSize:13, fontWeight:600 }}>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
