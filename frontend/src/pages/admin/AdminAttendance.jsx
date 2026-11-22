import { useEffect, useState } from 'react'
import {
  adminGetCourses,
  adminGetAttendanceStudents,
  adminSaveAttendance,
  adminGetAttendance,
  adminUpdateAttendance,
} from '../../api'

export default function AdminAttendance() {
  const [courses, setCourses]   = useState([])
  const [records, setRecords]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [markMode, setMarkMode] = useState(false)
  const [selCourse, setSelCourse] = useState('')
  const [date, setDate]         = useState(new Date().toISOString().slice(0,10))
  const [stuList, setStuList]   = useState([])  // [{student_id, name, status}]
  const [loadingStu, setLoadingStu] = useState(false)
  const [saving, setSaving]     = useState(false)
  // edit existing
  const [editRec, setEditRec]   = useState(null)
  const [editStatus, setEditStatus] = useState('Present')

  async function load() {
    setLoading(true)
    try {
      const [c, a] = await Promise.all([adminGetCourses(), adminGetAttendance()])
      setCourses(c.data || [])
      setRecords(a.data || [])
    } catch {}
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function loadStudents() {
    if (!selCourse) return
    setLoadingStu(true)
    try {
      const res = await adminGetAttendanceStudents(selCourse)
      setStuList((res.data || []).map(s => ({
        student_id: s.student_id,
        name: `${s.first_name} ${s.last_name}`,
        status: 'Present',
      })))
    } catch { alert('Failed to load students for this course.') }
    setLoadingStu(false)
  }

  function toggleStatus(idx, status) {
    setStuList(list => list.map((s, i) => i === idx ? { ...s, status } : s))
  }

  async function handleSaveAttendance() {
    setSaving(true)
    try {
      await adminSaveAttendance({
        course_id: selCourse,
        date,
        records: stuList.map(s => ({ student_id: s.student_id, status: s.status })),
      })
      setMarkMode(false)
      load()
    } catch (err) { alert(err.response?.data?.message || 'Save failed.') }
    setSaving(false)
  }

  async function handleEditSave() {
    try {
      await adminUpdateAttendance(editRec.attendance_id, { status: editStatus })
      setEditRec(null)
      load()
    } catch { alert('Update failed.') }
  }

  const courseOf = id => courses.find(c => c.course_id === id)

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <p>Mark and manage student attendance</p>
      </div>

      {!markMode ? (
        <>
          <div className="card">
            <div className="toolbar">
              <span className="card-title" style={{ marginBottom:0 }}>Attendance Records ({records.length})</span>
              <div className="toolbar-spacer" />
              <button id="mark-attendance-btn" className="btn btn-primary" onClick={() => setMarkMode(true)}>Mark Attendance</button>
            </div>

            {records.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">✅</div><p>No attendance records yet.</p></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Date</th><th>Course</th><th>Student</th><th>Status</th><th>Edit</th></tr>
                  </thead>
                  <tbody>
                    {records.map(r => {
                      const c = courseOf(r.course_id)
                      return (
                        <tr key={r.attendance_id}>
                          <td>{new Date(r.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</td>
                          <td>{c ? c.course_name : r.course_id}</td>
                          <td>{r.student_name || r.student_id}</td>
                          <td><span className={`badge badge-${r.status?.toLowerCase()}`}>{r.status}</span></td>
                          <td>
                            <button className="btn btn-outline btn-sm" onClick={() => { setEditRec(r); setEditStatus(r.status) }}>Edit</button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="card">
          <div className="card-title">Mark Attendance</div>

          <div className="form-row" style={{ marginBottom:16 }}>
            <div className="form-group">
              <label className="form-label">Course</label>
              <select className="form-select" value={selCourse}
                onChange={e => { setSelCourse(e.target.value); setStuList([]) }}>
                <option value="">Select course…</option>
                {courses.map(c => <option key={c.course_id} value={c.course_id}>{c.course_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
          </div>

          <div className="flex gap-8" style={{ marginBottom:16 }}>
            <button className="btn btn-outline" disabled={!selCourse || loadingStu} onClick={loadStudents}>
              {loadingStu ? 'Loading…' : 'Load Students'}
            </button>
            <button className="btn btn-outline" onClick={() => { setMarkMode(false); setStuList([]) }}>Cancel</button>
          </div>

          {stuList.length > 0 && (
            <>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>#</th><th>Student</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {stuList.map((s, i) => (
                      <tr key={s.student_id}>
                        <td style={{ color:'var(--text-muted)' }}>{i+1}</td>
                        <td>{s.name}</td>
                        <td>
                          <div className="attendance-radio-group">
                            {['Present','Absent','Late'].map(st => (
                              <label key={st}>
                                <input
                                  type="radio"
                                  className="att-radio"
                                  name={`att-${s.student_id}`}
                                  checked={s.status === st}
                                  onChange={() => toggleStatus(i, st)}
                                />
                                <span className="att-label" data-status={st}>{st}</span>
                              </label>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop:16 }}>
                <button id="save-attendance-btn" className="btn btn-primary" disabled={saving} onClick={handleSaveAttendance}>
                  {saving ? 'Saving…' : 'Save Attendance'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {editRec && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Edit Attendance</span>
              <button className="modal-close" onClick={() => setEditRec(null)}>×</button>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                <option>Present</option>
                <option>Absent</option>
                <option>Late</option>
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setEditRec(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleEditSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
