import { useEffect, useState } from 'react'
import { adminGetCourses, adminAddCourse, adminUpdateCourse, adminDeleteCourse } from '../../api'

const EMPTY = { course_name:'', credits:3 }

export default function AdminCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(null)
  const [form, setForm]       = useState(EMPTY)
  const [editId, setEditId]   = useState(null)
  const [saving, setSaving]   = useState(false)

  async function load() {
    setLoading(true)
    try { setCourses((await adminGetCourses()).data || []) } catch {}
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openAdd()    { setForm(EMPTY); setEditId(null); setModal('add') }
  function openEdit(c)  { setForm({ course_name: c.course_name, credits: c.credits }); setEditId(c.course_id); setModal('edit') }
  function closeModal() { setModal(null) }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true)
    try {
      modal === 'add' ? await adminAddCourse(form) : await adminUpdateCourse(editId, form)
      closeModal(); load()
    } catch (err) { alert(err.response?.data?.message || 'Save failed.') }
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this course?')) return
    try { await adminDeleteCourse(id); load() } catch { alert('Delete failed.') }
  }

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Courses</h1>
        <p>Manage course catalogue</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom:0 }}>All Courses ({courses.length})</span>
          <div className="toolbar-spacer" />
          <button id="add-course-btn" className="btn btn-primary" onClick={openAdd}>+ Add Course</button>
        </div>

        {courses.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📚</div><p>No courses yet.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Course Name</th><th>Credits</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {courses.map((c, i) => (
                  <tr key={c.course_id}>
                    <td style={{ color:'var(--text-muted)' }}>{i + 1}</td>
                    <td>{c.course_name}</td>
                    <td>{c.credits}</td>
                    <td>
                      <div className="flex gap-8">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>Edit</button>
                        <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(c.course_id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{modal === 'add' ? 'Add Course' : 'Edit Course'}</span>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Course Name</label>
                <input className="form-input" required value={form.course_name}
                  onChange={e => setForm(f => ({ ...f, course_name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Credits</label>
                <input className="form-input" type="number" min={1} max={10} required value={form.credits}
                  onChange={e => setForm(f => ({ ...f, credits: Number(e.target.value) }))} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button type="submit"  className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : modal === 'add' ? 'Add Course' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
