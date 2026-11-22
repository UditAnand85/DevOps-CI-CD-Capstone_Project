import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { adminLogin } from '../api'
import { useAuth } from '../context/AuthContext'

export default function AdminLogin() {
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
      const res = await adminLogin(form)
      login(res.data.token)
      navigate('/admin')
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
          <div className="logo-icon-lg" style={{ background:'#fff', color:'#000' }}>A</div>
          <div>
            <h2>Student Management System</h2>
            <p style={{ color:'var(--text-muted)', fontSize:12 }}>Administration Panel</p>
          </div>
        </div>

        <p className="login-title">Admin Login</p>
        <p className="login-sub">Sign in to the admin panel</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label className="form-label" htmlFor="admin-username">Email or Username</label>
            <input
              id="admin-username"
              className="form-input"
              type="text"
              autoComplete="off"
              placeholder="Admin email or username"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              className="form-input"
              type="password"
              autoComplete="new-password"
              placeholder="Admin password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <button id="admin-login-btn" className="btn btn-primary w-full" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In as Admin'}
          </button>
        </form>

        <div className="login-links">
          Student? <Link to="/login">Go to Student Login</Link>
        </div>
      </div>
    </div>
  )
}
