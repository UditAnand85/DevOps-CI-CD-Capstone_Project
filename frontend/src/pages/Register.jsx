import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { studentRegister } from '../api'
import { useAuth } from '../context/AuthContext'

const EMPTY = {
  first_name: '',
  last_name: '',
  email: '',
  username: '',
  password: '',
  confirm_password: '',
  current_semester: 1,
}

export default function Register() {
  const [form, setForm]   = useState(EMPTY)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  function set(field) {
    return (e) => setForm(f => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const { confirm_password, ...payload } = form
      const res = await studentRegister({ ...payload, current_semester: Number(payload.current_semester) })
      login(res.data.token, res.data.user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box" style={{ maxWidth: 480 }}>
        <div className="login-logo">
          <div className="logo-icon-lg">S</div>
          <div>
            <h2>Student Management System</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>University Portal</p>
          </div>
        </div>

        <p className="login-title">Create Account</p>
        <p className="login-sub">Register as a new student</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-first-name">First Name</label>
              <input
                id="reg-first-name"
                className="form-input"
                type="text"
                placeholder="First name"
                value={form.first_name}
                onChange={set('first_name')}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-last-name">Last Name</label>
              <input
                id="reg-last-name"
                className="form-input"
                type="text"
                placeholder="Last name"
                value={form.last_name}
                onChange={set('last_name')}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              className="form-input"
              type="email"
              placeholder="you@university.edu"
              value={form.email}
              onChange={set('email')}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-username">Username</label>
              <input
                id="reg-username"
                className="form-input"
                type="text"
                placeholder="Choose a username"
                value={form.username}
                onChange={set('username')}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-semester">Semester</label>
              <select
                id="reg-semester"
                className="form-select"
                value={form.current_semester}
                onChange={set('current_semester')}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                className="form-input"
                type="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={set('password')}
                required
                minLength={6}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm-password">Confirm Password</label>
              <input
                id="reg-confirm-password"
                className="form-input"
                type="password"
                placeholder="Re-enter password"
                value={form.confirm_password}
                onChange={set('confirm_password')}
                required
              />
            </div>
          </div>

          <button
            id="register-btn"
            className="btn btn-primary w-full"
            type="submit"
            disabled={loading}
            style={{ marginTop: 4 }}
          >
            {loading ? 'Creating Account…' : 'Create Account'}
          </button>
        </form>

        <div className="login-links">
          Already have an account?{' '}
          <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  )
}
