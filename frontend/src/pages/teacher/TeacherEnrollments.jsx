import { useEffect, useMemo, useState } from 'react'
import { teacherGetEnrollments } from '../../api'

export default function TeacherEnrollments() {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    teacherGetEnrollments()
      .then(response => setEnrollments(response.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const visible = useMemo(() => enrollments.filter(enrollment =>
    `${enrollment.student_name} ${enrollment.student_last} ${enrollment.course_name} ${enrollment.semester_name}`.toLowerCase().includes(search.toLowerCase())
  ), [enrollments, search])

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Student Course Enrollments</h1>
        <p>These enrollments follow each student's semester automatically.</p>
      </div>
      <div className="card">
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom: 0 }}>Enrollments ({visible.length})</span>
          <div className="toolbar-spacer" />
          <input className="form-input" style={{ maxWidth: 280 }} placeholder="Search students or courses" value={search} onChange={event => setSearch(event.target.value)} />
        </div>
        {visible.length === 0 ? <div className="empty-state"><p>No matching enrollments.</p></div> : (
          <div className="table-wrapper"><table>
            <thead><tr><th>Student</th><th>Semester</th><th>Course</th><th>Type</th><th>Credits</th></tr></thead>
            <tbody>{visible.map(enrollment => <tr key={`${enrollment.student_id}-${enrollment.course_id}`}>
              <td>{enrollment.student_name} {enrollment.student_last}</td>
              <td>{enrollment.semester_name}</td>
              <td>{enrollment.course_name}</td>
              <td>{enrollment.category}</td>
              <td>{enrollment.credits}</td>
            </tr>)}</tbody>
          </table></div>
        )}
      </div>
    </div>
  )
}
