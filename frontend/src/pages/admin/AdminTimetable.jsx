import { useEffect, useState } from 'react'
import {
  adminGetTimetable, adminGetCourses,
  adminAddTimetable, adminUpdateTimetable, adminDeleteTimetable,
} from '../../api'

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const EMPTY = { semester:1, course_id:'', day_of_week:'Monday', start_time:'09:00', end_time:'10:00', room_number:'' }

export default function AdminTimetable() {
  const [entries, setEntries] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(null)
  const [form, setForm]       = useState(EMPTY)
  const [editId, setEditId]   = useState(null)
  const [saving, setSaving]   = useState(false)

  async function load() {
    setLoading(true)
    try {
      const [t, c] = await Promise.all([adminGetTimetable(), adminGetCourses()])
      setEntries(t.data || [])
      setCourses(c.data || [])
    } catch {}
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openAdd()    { setForm(EMPTY); setEditId(null); setModal('add') }
  function openEdit(e)  {
    setForm({
      semester: e.semester, course_id: e.course_id,
      day_of_week: e.day_of_week, start_time: e.start_time,
      end_time: e.end_time, room_number: e.room_number,
    })
    setEditId(e.timetable_id); setModal('edit')
  }
  function closeModal() { setModal(null) }

  async function handleSave(ev) {
    ev.preventDefault(); setSaving(true)
    try {
      modal === 'add' ? await adminAddTimetable(form) : await adminUpdateTimetable(editId, form)
      closeModal(); load()
    } catch (err) { alert(err.response?.data?.message || 'Save failed.') }
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this timetable entry?')) return
    try { await adminDeleteTimetable(id); load() } catch { alert('Delete failed.') }
  }

  const courseOf = (id) => courses.find(c => c.course_id === id)

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Timetable</h1>
        <p>Manage class schedule entries</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom:0 }}>Timetable Entries ({entries.length})</span>
          <div className="toolbar-spacer" />
          <button id="add-timetable-btn" className="btn btn-primary" onClick={openAdd}>+ Add Entry</button>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📅</div><p>No timetable entries yet.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Sem</th><th>Course</th><th>Day</th><th>Time</th><th>Room</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {entries.map(e => {
                  const c = courseOf(e.course_id)
                  return (
                    <tr key={e.timetable_id}>
                      <td>{e.semester}</td>
                      <td>{c ? c.course_name : e.course_id}</td>
                      <td>{e.day_of_week}</td>
                      <td>{e.start_time} – {e.end_time}</td>
                      <td>{e.room_number}</td>
                      <td>
                        <div className="flex gap-8">
                          <button className="btn btn-outline btn-sm" onClick={() => openEdit(e)}>Edit</button>
                          <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(e.timetable_id)}>Delete</button>
                        </div>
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
              <span className="modal-title">{modal === 'add' ? 'Add Timetable Entry' : 'Edit Entry'}</span>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <select className="form-select" value={form.semester}
                    onChange={e => setForm(f => ({ ...f, semester: Number(e.target.value) }))}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Course</label>
                  <select className="form-select" required value={form.course_id}
                    onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}>
                    <option value="">Select…</option>
                    {courses.map(c => <option key={c.course_id} value={c.course_id}>{c.course_name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Day</label>
                  <select className="form-select" value={form.day_of_week}
                    onChange={e => setForm(f => ({ ...f, day_of_week: e.target.value }))}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Room Number</label>
                  <input className="form-input" required value={form.room_number}
                    onChange={e => setForm(f => ({ ...f, room_number: e.target.value }))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input className="form-input" type="time" required value={form.start_time}
                    onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input className="form-input" type="time" required value={form.end_time}
                    onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button type="submit"  className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : modal === 'add' ? 'Add Entry' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
