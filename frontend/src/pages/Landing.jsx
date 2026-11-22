import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Landing.css'

/* ── Animated particle-network canvas ── */
function ParticleCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx    = canvas.getContext('2d')
    let   animId

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const COUNT = 60
    const particles = Array.from({ length: COUNT }, () => ({
      x:  Math.random() * canvas.width,
      y:  Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r:  Math.random() * 2 + 1,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx   = particles[i].x - particles[j].x
          const dy   = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 140) {
            ctx.beginPath()
            ctx.strokeStyle = `rgba(255,255,255,${0.12 * (1 - dist / 140)})`
            ctx.lineWidth   = 0.7
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke()
          }
        }
      }

      // Dots
      particles.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.35)'
        ctx.fill()

        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
      })

      animId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="landing-canvas" />
}

/* ── Main Landing Page ── */
export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="landing-root">
      <ParticleCanvas />

      {/* ── Navbar ── */}
      <header className="landing-nav">
        <div className="landing-logo">
          <span className="landing-logo-icon">eT</span>
          <span className="landing-logo-text">EduTrack</span>
        </div>
        <button
          id="nav-signin"
          className="landing-nav-btn"
          onClick={() => navigate('/login')}
        >
          Portal Sign In →
        </button>
      </header>

      {/* ── Hero ── */}
      <main className="landing-hero">
        <div className="landing-badge">Student Management System</div>

        <h1 className="landing-title">
          <span className="landing-title-line">Your Academic</span>
          <span className="landing-title-accent">Journey</span>
          <span className="landing-title-line">Simplified.</span>
        </h1>

        <p className="landing-tagline">
          Track attendance, view timetables, access results — all in one place.
        </p>

        <div className="landing-cta-group">
          <button
            id="btn-signin"
            className="landing-btn landing-btn-primary"
            onClick={() => navigate('/login')}
          >
            Sign In to Portal
          </button>
        </div>

        <p className="landing-enrollment-notice">
          ℹ️ Student registration is handled exclusively by teachers and administrators.
        </p>
      </main>

      {/* ── Feature pills ── */}
      <footer className="landing-features">
        {['Attendance Tracking', 'Live Timetable', 'Results & Marks', 'Secure Login'].map(f => (
          <div key={f} className="landing-pill">{f}</div>
        ))}
      </footer>
    </div>
  )
}
