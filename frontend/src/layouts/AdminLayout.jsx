import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/admin',             icon: '⊞', label: 'Dashboard'   },
  { to: '/admin/students',    icon: '👥', label: 'Students'    },
  { to: '/admin/courses',     icon: '📚', label: 'Courses'     },
  { to: '/admin/enrollments', icon: '🔗', label: 'Enrollments' },
  { to: '/admin/timetable',   icon: '📅', label: 'Timetable'   },
  { to: '/admin/attendance',  icon: '✅', label: 'Attendance'  },
  { to: '/admin/results',     icon: '📊', label: 'Results'     },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed]   = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const isTeacher = user?.role === 'teacher'

  return (
    <div className="app-shell">
      {/* Mobile header */}
      <header className="header-bar">
        <button className="burger-btn" onClick={() => setMobileOpen(v => !v)}>☰</button>
        <span className="logo-text">SMS — {isTeacher ? 'Faculty Portal' : 'Admin'}</span>
      </header>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:140 }}
        />
      )}

      <nav className={`sidenav${collapsed ? ' collapsed' : ''}${mobileOpen ? ' open' : ''}`}>
        <div className="sidenav-logo">
          <div className="logo-icon">{isTeacher ? 'T' : 'A'}</div>
          <span className="logo-label">{isTeacher ? 'Faculty Panel' : 'Admin Panel'}<br/><small style={{fontWeight:400,opacity:0.6}}>SMS</small></span>
        </div>

        <div className="nav-section">
          <div className="nav-section-title">Manage</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </div>

        <div className="nav-section" style={{ marginTop:'auto' }}>
          <div className="nav-section-title">Account</div>
          <div className="nav-item" style={{ cursor:'default' }}>
            <span className="nav-icon">{isTeacher ? '👨‍🏫' : '🛡️'}</span>
            <span className="nav-label">{user?.username || (isTeacher ? 'Teacher' : 'Admin')}</span>
          </div>
          <button className="nav-item" style={{ width:'100%', background:'none', border:'none', textAlign:'left' }} onClick={handleLogout}>
            <span className="nav-icon">⎋</span>
            <span className="nav-label">Logout</span>
          </button>
        </div>

        <button className="collapse-btn" onClick={() => setCollapsed(v => !v)}>
          <span className="nav-icon">{collapsed ? '»' : '«'}</span>
          <span className="btn-label">Collapse</span>
        </button>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
