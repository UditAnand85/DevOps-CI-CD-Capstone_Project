import { useEffect, useState } from 'react'
import { getStudentCourses } from '../../api'

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getStudentCourses()
      .then(response => setCourses(response.data || []))
      .catch(() => setError('Could not load your courses. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>My Courses</h1>
        <p>Courses assigned to your current semester</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {!error && courses.length === 0 && <div className="empty-state"><p>No courses have been assigned to your semester yet.</p></div>}
      {courses.length > 0 && <div className="stats-grid">
        {courses.map(course => (
          <article key={course.course_id} className="card">
            <div className="card-title">{course.course_name}</div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>{course.semester_name}</p>
            <div className="flex gap-8">
              <span className="badge">{course.category}</span>
              <span className="badge">{course.credits} credits</span>
            </div>
            {course.teachers.length > 0 && <p style={{ color: 'var(--text-muted)', marginTop: 12 }}>Teacher{course.teachers.length > 1 ? 's' : ''}: {course.teachers.join(', ')}</p>}
          </article>
        ))}
      </div>}
    </div>
  )
}
