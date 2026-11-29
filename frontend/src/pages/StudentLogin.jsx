import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { studentLogin } from '../api'
import { useAuth } from '../context/AuthContext'

export default function StudentLogin() {
  const [form, setForm]   = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await studentLogin(form)
      login(res.data.token, res.data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-logo">
          <div className="logo-icon-lg">S</div>
          <div>
            <h2>Student Management System</h2>
            <p style={{ color:'var(--text-muted)', fontSize:12 }}>University Portal</p>
          </div>
        </div>

        <p className="login-title">Student Login</p>
        <p className="login-sub">Sign in to access your portal</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label className="form-label" htmlFor="username">Email or Username</label>
            <input
              id="username"
              className="form-input"
              type="text"
              autoComplete="off"
              placeholder="Enter your email or username"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              className="form-input"
              type="password"
              autoComplete="new-password"
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <button id="student-login-btn" className="btn btn-primary w-full" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="login-links">
          Teacher? <Link to="/teacher/login">Go to Teacher Login</Link>
        </div>
        <div className="login-links" style={{ marginTop: 8 }}>
          New here? <Link to="/new-here">Set up your account</Link>
        </div>
      </div>
    </div>
  )
}
