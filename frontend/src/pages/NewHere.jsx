import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { activateStudent, checkStudentEnrollment } from '../api'
import { useAuth } from '../context/AuthContext'

export default function NewHere() {
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [enrolled, setEnrolled] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function checkEnrollment(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)
    try {
      await checkStudentEnrollment({ email: email.trim() })
      setEnrolled(true)
      setNotice('Student record found. Choose a password for your account.')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not check your enrollment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function activateAccount(event) {
    event.preventDefault()
    setError('')
    if (newPassword.length < 8) {
      setError('Choose a password with at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const response = await activateStudent({
        email: email.trim(),
        new_password: newPassword,
      })
      login(response.data.token, response.data.user)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Could not set up your account. Check your details and try again.')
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
            <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>Student Portal</p>
          </div>
        </div>

        <p className="login-title">New here?</p>
        <p className="login-sub">Enter your student email. If your teacher has enrolled you, you can set your password and sign in.</p>
        {error && <div className="login-error" role="alert">{error}</div>}
        {notice && <div className="alert alert-success" role="status">{notice}</div>}

        {!enrolled ? (
          <form onSubmit={checkEnrollment}>
            <div className="form-group">
              <label className="form-label" htmlFor="setup-email">Student email</label>
              <input id="setup-email" className="form-input" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading}>
              {loading ? 'Checking email…' : 'Continue'}
            </button>
          </form>
        ) : (
          <form onSubmit={activateAccount}>
            <div className="form-group">
              <label className="form-label" htmlFor="setup-new-password">New password</label>
              <input id="setup-new-password" className="form-input" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={event => setNewPassword(event.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="setup-confirm-password">Confirm new password</label>
              <input id="setup-confirm-password" className="form-input" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} />
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading}>
              {loading ? 'Setting password…' : 'Set password and sign in'}
            </button>
            <button className="btn btn-outline w-full" type="button" disabled={loading} onClick={() => { setEnrolled(false); setNotice(''); setError(''); setNewPassword(''); setConfirmPassword('') }} style={{ marginTop: 8 }}>
              Use a different email
            </button>
          </form>
        )}

        <div className="login-links">
          Already set up? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
