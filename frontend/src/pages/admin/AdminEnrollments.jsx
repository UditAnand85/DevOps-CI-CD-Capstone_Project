import { useEffect, useState } from 'react'
import { adminGetEnrollments, adminGetStudents, adminGetCourses, adminAddEnrollment, adminDeleteEnrollment } from '../../api'

export default function AdminEnrollments() {
  const [enrollments, setEnrollments] = useState([])
  const [students, setStudents]       = useState([])
  const [courses, setCourses]         = useState([])
  const [loading, setLoading]         = useState(true)
  const [modal, setModal]             = useState(false)
  const [form, setForm]               = useState({ student_id:'', course_id:'' })
  const [saving, setSaving]           = useState(false)

  async function load() {
    setLoading(true)
    try {
      const [e, s, c] = await Promise.all([adminGetEnrollments(), adminGetStudents(), adminGetCourses()])
      setEnrollments(e.data || [])
      setStudents(s.data || [])
      setCourses(c.data || [])
    } catch {}
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function handleSave(e) {
    e.preventDefault(); setSaving(true)
    try {
      await adminAddEnrollment(form)
      setModal(false); load()
    } catch (err) { alert(err.response?.data?.message || 'Save failed.') }
    setSaving(false)
  }

  async function handleDelete(student_id, course_id) {
    if (!window.confirm('Remove this enrollment?')) return
    try { await adminDeleteEnrollment({ student_id, course_id }); load() }
    catch { alert('Delete failed.') }
  }

  const nameOf = (s) => `${s.first_name} ${s.last_name}`

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Enrollments</h1>
        <p>Manage student-course enrollments</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom:0 }}>Enrollments ({enrollments.length})</span>
          <div className="toolbar-spacer" />
          <button id="add-enrollment-btn" className="btn btn-primary" onClick={() => { setForm({ student_id:'', course_id:'' }); setModal(true) }}>+ Enroll Student</button>
        </div>

        {enrollments.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🔗</div><p>No enrollments yet.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Student</th><th>Course</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {enrollments.map((en, i) => {
                  const stu = students.find(s => s.student_id === en.student_id)
                  const crs = courses.find(c => c.course_id === en.course_id)
                  return (
                    <tr key={`${en.student_id}-${en.course_id}`}>
                      <td style={{ color:'var(--text-muted)' }}>{i+1}</td>
                      <td>{stu ? nameOf(stu) : en.student_id}</td>
                      <td>{crs ? crs.course_name : en.course_id}</td>
                      <td>
                        <button className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(en.student_id, en.course_id)}>Remove</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Enroll Student</span>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Student</label>
                <select className="form-select" required value={form.student_id}
                  onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))}>
                  <option value="">Select student…</option>
                  {students.map(s => <option key={s.student_id} value={s.student_id}>{nameOf(s)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Course</label>
                <select className="form-select" required value={form.course_id}
                  onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}>
                  <option value="">Select course…</option>
                  {courses.map(c => <option key={c.course_id} value={c.course_id}>{c.course_name}</option>)}
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit"  className="btn btn-primary" disabled={saving}>
                  {saving ? 'Enrolling…' : 'Enroll'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
