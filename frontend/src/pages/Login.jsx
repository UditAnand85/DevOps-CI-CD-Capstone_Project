import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { studentLogin, teacherLogin, adminLogin } from '../api'
import { useAuth } from '../context/AuthContext'
import './Login.css'

const ROLES = {
  student: {
    key: 'student',
    title: 'Student',
    badge: 'Academic Portal',
    icon: '🎓',
    desc: 'View your course timetables, attendance percentages, and semester exam results.',
    actionLabel: 'Login as Student',
    destination: '/dashboard',
    themeColor: 'student',
  },
  teacher: {
    key: 'teacher',
    title: 'Teacher',
    badge: 'Faculty Portal',
    icon: '👨‍🏫',
    desc: 'Register students, mark attendance, import data, and publish exam marks.',
    actionLabel: 'Login as Teacher',
    destination: '/admin',
    themeColor: 'teacher',
  },
  admin: {
    key: 'admin',
    title: 'Admin',
    badge: 'System Admin',
    icon: '🛡️',
    desc: 'Configure university courses, manage timetables, user access, and departments.',
    actionLabel: 'Login as Admin',
    destination: '/admin',
    themeColor: 'admin',
  },
}

export default function Login({ defaultRole = 'student' }) {
  const [searchParams] = useSearchParams()
  const initialRoleParam = searchParams.get('role')
  const initialRole = ROLES[initialRoleParam] ? initialRoleParam : (ROLES[defaultRole] ? defaultRole : 'student')

  const [selectedRole, setSelectedRole] = useState(initialRole)
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const identifierInputRef = useRef(null)
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (initialRoleParam && ROLES[initialRoleParam]) {
      setSelectedRole(initialRoleParam)
    }
  }, [initialRoleParam])

  // Dedicated authentication dispatcher
  async function performAuth(roleKey) {
    const roleConfig = ROLES[roleKey]
    if (!roleConfig) return

    setError('')
    const trimmedUser = form.username.trim()
    const trimmedPass = form.password

    if (!trimmedUser) {
      setError('Please enter your username or email address.')
      identifierInputRef.current?.focus()
      return
    }

    if (!trimmedPass) {
      setError('Please enter your account password.')
      return
    }

    setLoading(true)

    try {
      let res
      const payload = {
        identifier: trimmedUser,
        username: trimmedUser,
        email: trimmedUser,
        password: trimmedPass,
      }

      if (roleKey === 'student') {
        res = await studentLogin(payload)
      } else if (roleKey === 'teacher') {
        res = await teacherLogin(payload)
      } else if (roleKey === 'admin') {
        res = await adminLogin(payload)
      }

      if (res?.data?.token) {
        login(res.data.token)
        navigate(roleConfig.destination)
      } else {
        throw new Error('No authentication token received.')
      }
    } catch (err) {
      const serverMsg = err.response?.data?.error || err.response?.data?.message
      if (serverMsg) {
        setError(serverMsg)
      } else if (roleKey === 'student') {
        setError('Invalid student credentials. Please verify your email/username and password.')
      } else if (roleKey === 'teacher') {
        setError('Invalid teacher credentials. Please verify your faculty username and password.')
      } else {
        setError('Invalid admin credentials. Please verify your administrator username and password.')
      }
    } finally {
      setLoading(false)
    }
  }

  // Handle submit from left-half form
  function handleFormSubmit(e) {
    e.preventDefault()
    performAuth(selectedRole)
  }

  // Handle click on right-half role option button
  function handleRoleOptionClick(roleKey) {
    setSelectedRole(roleKey)
    // If username and password are provided, directly login with that role
    if (form.username.trim() && form.password) {
      performAuth(roleKey)
    } else {
      // Otherwise set active role and focus input
      setError('')
      identifierInputRef.current?.focus()
    }
  }

  const activeRoleData = ROLES[selectedRole]

  return (
    <div className="split-login-root">
      <div className="split-login-card">

        {/* ── FIRST HALF: USERNAME/EMAIL & PASSWORD FORM ── */}
        <section className="login-left-half" aria-label="Credentials Form">
          <div>
            <div className="login-top-bar">
              <button
                className="login-back-link"
                onClick={() => navigate('/')}
                title="Return to Landing Page"
              >
                ← Back to Home
              </button>

              <div className="login-brand-mini">
                <span className="login-brand-icon">eT</span>
                <span className="login-brand-name">EduTrack</span>
              </div>
            </div>

            <div className="login-header-group">
              <h1 className="login-page-title">Sign In</h1>
              <p className="login-page-desc">
                Enter your credentials to access your academic dashboard.
              </p>
            </div>

            {/* Active role status indicator */}
            <div className={`active-role-indicator ${activeRoleData.themeColor}`}>
              <span className="active-role-dot"></span>
              <span>Signing in to: <strong>{activeRoleData.title} Portal</strong></span>
            </div>

            {/* Error banner */}
            {error && (
              <div className="login-error-alert" role="alert">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Credentials form */}
            <form onSubmit={handleFormSubmit} noValidate autoComplete="off">
              <div className="login-field-group">
                <label className="login-label" htmlFor="login-identifier">
                  Username or Email
                </label>
                <div className="login-input-wrap">
                  <input
                    ref={identifierInputRef}
                    id="login-identifier"
                    name="login_account_id"
                    className="login-input"
                    type="text"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck="false"
                    data-lpignore="true"
                    data-1p-ignore
                    placeholder="Enter your username or email"
                    value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="login-field-group">
                <label className="login-label" htmlFor="login-password">
                  Password
                </label>
                <div className="login-input-wrap">
                  <input
                    id="login-password"
                    name="login_account_key"
                    className="login-input has-toggle"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-1p-ignore
                    placeholder="Enter your account password"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    className="login-toggle-pw"
                    onClick={() => setShowPassword(v => !v)}
                    tabIndex={-1}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                id="btn-submit-login"
                type="submit"
                className={`login-submit-btn ${activeRoleData.themeColor}`}
                disabled={loading}
              >
                {loading ? (
                  <span>Authenticating…</span>
                ) : (
                  <span>Sign In as {activeRoleData.title}</span>
                )}
              </button>
            </form>
          </div>

          {/* Student enrollment notice (Requirement: student registration can only be done by teachers) */}
          <div className="login-footer-note">
            <span>
              ℹ️ <strong>Note:</strong> Student self-registration is disabled. Students can only be enrolled and registered by teachers or administrators.
            </span>
          </div>
        </section>

        {/* ── SECOND HALF: OPTIONS BUTTONS (STUDENT, TEACHER, ADMIN) ── */}
        <section className="login-right-half" aria-label="Portal Selection">
          <div>
            <div className="login-roles-header">
              <h2 className="login-roles-title">Select Portal</h2>
              <p className="login-roles-subtitle">
                Choose your role to authenticate with separate credentials:
              </p>
            </div>

            <div className="role-options-group">
              {/* Option i: Login as student */}
              <div
                id="role-option-student"
                className={`role-option-card student ${selectedRole === 'student' ? 'selected' : ''}`}
                onClick={() => handleRoleOptionClick('student')}
                role="button"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && handleRoleOptionClick('student')}
              >
                <div className="role-option-main">
                  <div className="role-icon-box">🎓</div>
                  <div>
                    <div className="role-info-title-wrap">
                      <h3 className="role-info-title">Student</h3>
                      <span className="role-info-badge">Academic</span>
                    </div>
                    <p className="role-info-desc">
                      View timetables, attendance history & course grades.
                    </p>
                  </div>
                </div>
                <button
                  id="btn-login-as-student"
                  type="button"
                  className="role-action-btn student"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRoleOptionClick('student')
                  }}
                  disabled={loading}
                >
                  Login as Student
                </button>
              </div>

              {/* Option ii: Login as Teacher */}
              <div
                id="role-option-teacher"
                className={`role-option-card teacher ${selectedRole === 'teacher' ? 'selected' : ''}`}
                onClick={() => handleRoleOptionClick('teacher')}
                role="button"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && handleRoleOptionClick('teacher')}
              >
                <div className="role-option-main">
                  <div className="role-icon-box">👨‍🏫</div>
                  <div>
                    <div className="role-info-title-wrap">
                      <h3 className="role-info-title">Teacher</h3>
                      <span className="role-info-badge">Faculty</span>
                    </div>
                    <p className="role-info-desc">
                      Register students, take class attendance & upload results.
                    </p>
                  </div>
                </div>
                <button
                  id="btn-login-as-teacher"
                  type="button"
                  className="role-action-btn teacher"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRoleOptionClick('teacher')
                  }}
                  disabled={loading}
                >
                  Login as Teacher
                </button>
              </div>

              {/* Option iii: Login as Admin */}
              <div
                id="role-option-admin"
                className={`role-option-card admin ${selectedRole === 'admin' ? 'selected' : ''}`}
                onClick={() => handleRoleOptionClick('admin')}
                role="button"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && handleRoleOptionClick('admin')}
              >
                <div className="role-option-main">
                  <div className="role-icon-box">🛡️</div>
                  <div>
                    <div className="role-info-title-wrap">
                      <h3 className="role-info-title">Admin</h3>
                      <span className="role-info-badge">Management</span>
                    </div>
                    <p className="role-info-desc">
                      Full system administration, courses, enrollments & logs.
                    </p>
                  </div>
                </div>
                <button
                  id="btn-login-as-admin"
                  type="button"
                  className="role-action-btn admin"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRoleOptionClick('admin')
                  }}
                  disabled={loading}
                >
                  Login as Admin
                </button>
              </div>
            </div>
          </div>

          <div className="role-right-footer">
            <span className="role-hint-pill">
              🔒 End-to-end encrypted authentication
            </span>
            <span className="role-hint-pill">
              EduTrack v2.4
            </span>
          </div>
        </section>

      </div>
    </div>
  )
}
