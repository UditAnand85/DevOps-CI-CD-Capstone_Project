import { useEffect, useState } from 'react'
import {
  teacherGetCourses,
  teacherGetAttendanceStudents,
  teacherSaveAttendance,
  teacherGetAttendance,
} from '../../api'

function localDateValue() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function formatDate(value) {
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function TeacherAttendance() {
  const [courses, setCourses] = useState([])
  const [records, setRecords] = useState([])
  const [selCourse, setSelCourse] = useState('')
  const [date, setDate] = useState(localDateValue)
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingRoster, setLoadingRoster] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function refreshRecords() {
    const response = await teacherGetAttendance()
    setRecords(response.data || [])
  }

  useEffect(() => {
    Promise.all([teacherGetCourses(), teacherGetAttendance()])
      .then(([courseResponse, attendanceResponse]) => {
        setCourses((courseResponse.data || []).filter(course => course.taught_by_me))
        setRecords(attendanceResponse.data || [])
      })
      .catch(() => setError('Could not load attendance data. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  async function loadRoster() {
    if (!selCourse || !date) return
    setError('')
    setNotice('')
    const course = courses.find(item => String(item.course_id) === String(selCourse))
    const chosenWeekday = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' })
    if (course?.day_of_week && chosenWeekday !== course.day_of_week) {
      setError(`This course is scheduled on ${course.day_of_week}. Choose a matching date.`)
      setStudents([])
      return
    }
    setStudents([])
    setLoadingRoster(true)
    try {
      const [rosterResponse, savedResponse] = await Promise.all([
        teacherGetAttendanceStudents(selCourse),
        teacherGetAttendance({ course_id: Number(selCourse), date }),
      ])
      const savedByStudent = new Map((savedResponse.data || []).map(record => [record.student_id, record.status]))
      setStudents((rosterResponse.data || []).map(student => ({
        ...student,
        status: savedByStudent.get(student.student_id) || 'absent',
      })))
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not load the class roster.')
    } finally { setLoadingRoster(false) }
  }

  function setAllPresent(checked) {
    setStudents(current => current.map(student => ({ ...student, status: checked ? 'present' : 'absent' })))
  }

  function togglePresent(studentId, checked) {
    setStudents(current => current.map(student => student.student_id === studentId
      ? { ...student, status: checked ? 'present' : 'absent' }
      : student))
  }

  async function saveAttendance() {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await teacherSaveAttendance({
        course_id: Number(selCourse),
        date,
        records: students.map(({ student_id, status }) => ({ student_id, status })),
      })
      setNotice(response.data?.message || 'Attendance saved.')
      await refreshRecords()
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not save attendance.')
    } finally { setSaving(false) }
  }

  const selectedCourse = courses.find(course => String(course.course_id) === String(selCourse))
  const presentCount = students.filter(student => student.status === 'present' || student.status === 'late').length

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <p>Select a course and class date, then mark each enrolled student.</p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      <div className="card">
        <div className="card-title">Mark a Class</div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="attendance-course">Course</label>
            <select id="attendance-course" className="form-select" value={selCourse} onChange={event => { setSelCourse(event.target.value); setStudents([]); setNotice('') }}>
              <option value="">Select course...</option>
              {courses.map(course => <option key={course.course_id} value={course.course_id}>
                {course.course_name}{course.day_of_week ? ` — ${course.day_of_week} ${String(course.start_time).slice(0, 5)}` : ''}
              </option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="attendance-date">Class date</label>
            <input id="attendance-date" className="form-input" type="date" max={localDateValue()} value={date} onChange={event => { setDate(event.target.value); setStudents([]); setNotice('') }} />
          </div>
        </div>
        <div className="flex gap-8" style={{ alignItems: 'center' }}>
          <button className="btn btn-primary" disabled={!selCourse || !date || loadingRoster} onClick={loadRoster}>
            {loadingRoster ? 'Loading roster...' : 'Load class roster'}
          </button>
          {selectedCourse?.day_of_week && <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Scheduled {selectedCourse.day_of_week} at {String(selectedCourse.start_time).slice(0, 5)}</span>}
        </div>

        {students.length > 0 && <div style={{ marginTop: 20 }}>
          <div className="toolbar">
            <span className="card-title" style={{ marginBottom: 0 }}>{selectedCourse?.course_name} · {students.length} students</span>
            <div className="toolbar-spacer" />
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{presentCount} present</span>
            <button className="btn btn-outline btn-sm" onClick={() => setAllPresent(true)}>Mark all present</button>
            <button className="btn btn-outline btn-sm" onClick={() => setAllPresent(false)}>Clear all</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>#</th><th>Student</th><th>Username</th><th>Present</th></tr></thead>
              <tbody>{students.map((student, index) => <tr key={student.student_id}>
                <td style={{ color: 'var(--text-muted)' }}>{index + 1}</td>
                <td>{student.first_name} {student.last_name}</td>
                <td>{student.username}</td>
                <td><label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={student.status === 'present' || student.status === 'late'} onChange={event => togglePresent(student.student_id, event.target.checked)} />
                  {student.status === 'late' ? 'Late' : student.status === 'present' ? 'Present' : 'Absent'}
                </label></td>
              </tr>)}</tbody>
            </table>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} disabled={saving} onClick={saveAttendance}>
            {saving ? 'Saving...' : 'Save attendance'}
          </button>
        </div>}
        {selCourse && !loadingRoster && students.length === 0 && <p style={{ marginTop: 16, color: 'var(--text-muted)' }}>Load the roster to enter attendance for this class.</p>}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom: 0 }}>Saved Attendance ({records.length} student records)</span>
          <div className="toolbar-spacer" />
          <button className="btn btn-outline btn-sm" onClick={() => refreshRecords().catch(() => setError('Could not refresh attendance.'))}>Refresh</button>
        </div>
        {records.length === 0 ? <div className="empty-state"><p>No attendance has been recorded yet.</p></div> : (
          <div className="table-wrapper"><table>
            <thead><tr><th>Date</th><th>Course</th><th>Student</th><th>Status</th></tr></thead>
            <tbody>{records.map(record => <tr key={record.attendance_id}>
              <td>{formatDate(record.date)}</td>
              <td>{record.course_name}</td>
              <td>{record.student_name} {record.student_last}</td>
              <td><span className={`badge badge-${record.status}`}>{record.status}</span></td>
            </tr>)}</tbody>
          </table></div>
        )}
      </div>
    </div>
  )
}
