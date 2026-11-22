import { useEffect, useState } from 'react'
import {
  adminGetStudents, adminGetCourses,
  adminGetAttendance, adminGetResults,
} from '../../api'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students:0, courses:0, attendance:0, results:0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      adminGetStudents(), adminGetCourses(), adminGetAttendance(), adminGetResults()
    ]).then(([s, c, a, r]) => {
      setStats({
        students:   (s.data || []).length,
        courses:    (c.data || []).length,
        attendance: (a.data || []).length,
        results:    (r.data || []).length,
      })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Student Management System — Overview</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{stats.students}</div>
          <div className="stat-label">Students</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-value">{stats.courses}</div>
          <div className="stat-label">Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{stats.attendance}</div>
          <div className="stat-label">Attendance Records</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{stats.results}</div>
          <div className="stat-label">Result Records</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Admin Modules</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:12 }}>
          {[
            { href:'/admin/students',    icon:'👥', label:'Students'    },
            { href:'/admin/courses',     icon:'📚', label:'Courses'     },
            { href:'/admin/enrollments', icon:'🔗', label:'Enrollments' },
            { href:'/admin/timetable',   icon:'📅', label:'Timetable'   },
            { href:'/admin/attendance',  icon:'✅', label:'Attendance'  },
            { href:'/admin/results',     icon:'📊', label:'Results'     },
          ].map(m => (
            <a
              key={m.href}
              href={m.href}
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
              <span style={{ fontSize:26 }}>{m.icon}</span>
              <span style={{ fontSize:13, fontWeight:600 }}>{m.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
