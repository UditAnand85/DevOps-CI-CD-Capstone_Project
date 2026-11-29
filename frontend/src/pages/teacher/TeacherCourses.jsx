import { useEffect, useState } from 'react'
import {
  teacherGetCourses, teacherGetTeachers, teacherGetSemesters,
  teacherAddCourse, teacherUpdateCourse, teacherDeleteCourse,
} from '../../api'
import { useAuth } from '../../context/AuthContext'

const EMPTY = { course_name: '', semester_id: 1, category: 'major', credits: 4, teacher_ids: [] }

export default function TeacherCourses() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [semesters, setSemesters] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ ...EMPTY, teacher_ids: user?.id ? [user.id] : [] })
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [assignedOnly, setAssignedOnly] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const [courseResponse, teacherResponse, semesterResponse] = await Promise.all([teacherGetCourses(), teacherGetTeachers(), teacherGetSemesters()])
      setCourses(courseResponse.data || [])
      setTeachers(teacherResponse.data || [])
      setSemesters(semesterResponse.data || [])
    } catch { /* Keep the screen available if a request fails. */ }
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openAdd() { setForm({ ...EMPTY, teacher_ids: user?.id ? [user.id] : [] }); setEditId(null); setModal('add') }
  function openEdit(course) {
    setForm({ course_name: course.course_name, semester_id: course.semester_id, category: course.category, credits: course.credits, teacher_ids: course.teacher_ids })
    setEditId(course.course_id)
    setModal('edit')
  }

  async function handleSave(event) {
    event.preventDefault()
    setSaving(true)
    try {
      if (modal === 'add') await teacherAddCourse(form)
      else await teacherUpdateCourse(editId, form)
      setModal(null)
      await load()
    } catch (error) {
      window.alert(error.response?.data?.error || 'Could not save this course.')
    } finally { setSaving(false) }
  }

  async function handleDelete(courseId) {
    if (!window.confirm('Delete this course? Its student enrollments and teacher assignments will also be removed.')) return
    try { await teacherDeleteCourse(courseId); await load() }
    catch { window.alert('Could not delete this course.') }
  }

  function setTeachersSelected(event) {
    setForm(current => ({ ...current, teacher_ids: [...event.target.selectedOptions].map(option => Number(option.value)) }))
  }

  const visibleCourses = courses.filter(course => !assignedOnly || course.taught_by_me)
  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Courses</h1>
        <p>Courses are organized by semester and can be assigned to multiple teachers.</p>
      </div>
      <div className="card">
        <div className="toolbar">
          <span className="card-title" style={{ marginBottom: 0 }}>{assignedOnly ? 'My Courses' : 'All Courses'} ({visibleCourses.length})</span>
          <div className="toolbar-spacer" />
          <button className="btn btn-outline" onClick={() => setAssignedOnly(value => !value)}>{assignedOnly ? 'Show all courses' : 'Show my courses'}</button>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Course</button>
        </div>
        {visibleCourses.length === 0 ? <div className="empty-state"><p>No courses found.</p></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Course</th><th>Semester</th><th>Type</th><th>Credits</th><th>Teachers</th><th>Actions</th></tr></thead>
              <tbody>{visibleCourses.map(course => (
                <tr key={course.course_id}>
                  <td>{course.course_name}</td>
                  <td>{course.semester_name}</td>
                  <td>{course.category}</td>
                  <td>{course.credits}</td>
                  <td>{course.teachers.map(teacher => teacher.name).join(', ') || 'Unassigned'}</td>
                  <td><div className="flex gap-8">
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(course)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(course.course_id)}>Delete</button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>

      {modal && <div className="modal-overlay"><div className="modal">
        <div className="modal-header"><span className="modal-title">{modal === 'add' ? 'Add Course' : 'Edit Course'}</span><button className="modal-close" onClick={() => setModal(null)}>×</button></div>
        <form onSubmit={handleSave}>
          <div className="form-group"><label className="form-label">Course name</label><input className="form-input" required maxLength={255} value={form.course_name} onChange={event => setForm(current => ({ ...current, course_name: event.target.value }))} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Semester</label><select className="form-select" value={form.semester_id} onChange={event => setForm(current => ({ ...current, semester_id: Number(event.target.value) }))}>{semesters.map(semester => <option key={semester.semester_id} value={semester.semester_id}>{semester.semester_name}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Course type</label><select className="form-select" value={form.category} onChange={event => setForm(current => ({ ...current, category: event.target.value, credits: event.target.value === 'major' ? 4 : 2 }))}><option value="major">Major</option><option value="minor">Minor</option></select></div>
          </div>
          <div className="form-group"><label className="form-label">Credits</label><input className="form-input" type="number" min={1} max={10} required value={form.credits} onChange={event => setForm(current => ({ ...current, credits: Number(event.target.value) }))} /></div>
          <div className="form-group"><label className="form-label">Teachers (select multiple)</label><select className="form-select" multiple size={Math.min(teachers.length, 5) || 1} value={form.teacher_ids.map(String)} onChange={setTeachersSelected}>{teachers.map(teacher => <option key={teacher.teacher_id} value={teacher.teacher_id}>{teacher.full_name || teacher.username}</option>)}</select><small style={{ color: 'var(--text-muted)' }}>Hold Ctrl (Windows) or Command (Mac) to select more than one.</small></div>
          <div className="modal-footer"><button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Course'}</button></div>
        </form>
      </div></div>}
    </div>
  )
}
