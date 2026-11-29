import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { teacherGetStudents, teacherGetCourses, teacherGetAttendance } from '../../api'

export default function TeacherDashboard() {
  const [stats, setStats] = useState({ students: 0, courses: 0, attendance: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([teacherGetStudents(), teacherGetCourses(), teacherGetAttendance()])
      .then(([students, courses, attendance]) => setStats({
        students: (students.data || []).length,
        courses: (courses.data || []).length,
        attendance: (attendance.data || []).length,
      }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  const modules = [
    { to: '/teacher/students', icon: '👥', label: 'Students' },
    { to: '/teacher/courses', icon: '📚', label: 'Courses' },
    { to: '/teacher/enrollments', icon: '🔗', label: 'Enrollments' },
    { to: '/teacher/timetable', icon: '📅', label: 'Timetable' },
    { to: '/teacher/attendance', icon: '✅', label: 'Attendance' },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>Teacher Dashboard</h1>
        <p>Student Management System — Overview</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon">👥</div><div className="stat-value">{stats.students}</div><div className="stat-label">Students</div></div>
        <div className="stat-card"><div className="stat-icon">📚</div><div className="stat-value">{stats.courses}</div><div className="stat-label">Courses</div></div>
        <div className="stat-card"><div className="stat-icon">✅</div><div className="stat-value">{stats.attendance}</div><div className="stat-label">Attendance Records</div></div>
      </div>

      <div className="card">
        <div className="card-title">Teacher Modules</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:12 }}>
          {modules.map(module => (
            <Link key={module.to} to={module.to} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'20px 12px', background:'var(--bg-3)', border:'1px solid var(--border)', borderRadius:'var(--radius)', color:'var(--text)', transition:'border-color 0.2s' }}>
              <span style={{ fontSize:26 }}>{module.icon}</span>
              <span style={{ fontSize:13, fontWeight:600 }}>{module.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
