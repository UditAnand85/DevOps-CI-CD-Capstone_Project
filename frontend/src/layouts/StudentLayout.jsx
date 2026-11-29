import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/dashboard/courses',    icon: '📚', label: 'My Courses'  },
  { to: '/dashboard',            icon: '⊞', label: 'Dashboard'  },
  { to: '/dashboard/timetable',  icon: '📅', label: 'Timetable'  },
  { to: '/dashboard/attendance', icon: '✅', label: 'Attendance' },
]

export default function StudentLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      {/* Mobile header */}
      <header className="header-bar">
        <button className="burger-btn" onClick={() => setMobileOpen(v => !v)}>☰</button>
        <span className="logo-text">Student Management System</span>
      </header>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:140 }}
        />
      )}

      {/* Side nav */}
      <nav className={`sidenav${collapsed ? ' collapsed' : ''}${mobileOpen ? ' open' : ''}`}>
        <div className="sidenav-logo">
          <div className="logo-icon">S</div>
          <span className="logo-label">Student Management<br/>System</span>
        </div>

        <div className="nav-section">
          <div className="nav-section-title">Menu</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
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
            <span className="nav-icon">👤</span>
            <span className="nav-label">{user?.username || 'Student'}</span>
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
