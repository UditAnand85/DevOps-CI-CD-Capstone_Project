import { useEffect, useState } from 'react'
import {
  adminGetCourses,
  adminGetResultStudents,
  adminSaveResults,
  adminGetResults,
  adminUpdateResult,
} from '../../api'

export default function AdminResults() {
  const [courses, setCourses]   = useState([])
  const [records, setRecords]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [enterMode, setEnterMode] = useState(false)
  const [selCourse, setSelCourse] = useState('')
  const [examType, setExamType] = useState('Midterm')
  const [maxMarks, setMaxMarks] = useState(100)
  const [stuList, setStuList]   = useState([]) // [{student_id, name, marks}]
  const [loadingStu, setLoadingStu] = useState(false)
  const [saving, setSaving]     = useState(false)
  const [editRec, setEditRec]   = useState(null)
  const [editMarks, setEditMarks] = useState('')

  async function load() {
    setLoading(true)
    try {
      const [c, r] = await Promise.all([adminGetCourses(), adminGetResults()])
      setCourses(c.data || [])
      setRecords(r.data || [])
    } catch {}
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function loadStudents() {
    if (!selCourse) return
    setLoadingStu(true)
    try {
      const res = await adminGetResultStudents(selCourse)
      setStuList((res.data || []).map(s => ({
        student_id: s.student_id,
        name: `${s.first_name} ${s.last_name}`,
        marks: '',
      })))
    } catch { alert('Failed to load students.') }
    setLoadingStu(false)
  }

  function setMark(idx, val) {
    setStuList(list => list.map((s, i) => i === idx ? { ...s, marks: val } : s))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await adminSaveResults({
        course_id: selCourse,
        exam_type: examType,
        max_marks: maxMarks,
        records: stuList.map(s => ({
          student_id: s.student_id,
          marks_obtained: Number(s.marks) || 0,
        })),
      })
      setEnterMode(false); setStuList([]); load()
    } catch (err) { alert(err.response?.data?.message || 'Save failed.') }
    setSaving(false)
  }

  async function handleEditSave() {
    try {
      await adminUpdateResult(editRec.result_id, { marks_obtained: Number(editMarks) })
      setEditRec(null); load()
    } catch { alert('Update failed.') }
  }

  const courseOf = id => courses.find(c => c.course_id === id)

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Results</h1>
        <p>Enter and manage student marks</p>
      </div>

      {!enterMode ? (
        <div className="card">
          <div className="toolbar">
            <span className="card-title" style={{ marginBottom:0 }}>Result Records ({records.length})</span>
            <div className="toolbar-spacer" />
            <button id="enter-results-btn" className="btn btn-primary" onClick={() => setEnterMode(true)}>Enter Marks</button>
          </div>

          {records.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📊</div><p>No results yet.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Student</th><th>Course</th><th>Exam</th><th>Marks</th><th>Max</th><th>%</th><th>Edit</th></tr>
                </thead>
                <tbody>
                  {records.map(r => {
                    const c = courseOf(r.course_id)
                    const pct = Math.round((r.marks_obtained / r.max_marks) * 100)
                    return (
                      <tr key={r.result_id}>
                        <td>{r.student_name || r.student_id}</td>
                        <td>{c ? c.course_name : r.course_id}</td>
                        <td>{r.exam_type}</td>
                        <td>{r.marks_obtained}</td>
                        <td>{r.max_marks}</td>
                        <td style={{ color: pct >= 40 ? 'var(--success)' : 'var(--danger)', fontWeight:600 }}>{pct}%</td>
                        <td>
                          <button className="btn btn-outline btn-sm"
                            onClick={() => { setEditRec(r); setEditMarks(r.marks_obtained) }}>Edit</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="card-title">Enter Marks</div>

          <div className="form-row" style={{ marginBottom:12 }}>
            <div className="form-group">
              <label className="form-label">Course</label>
              <select className="form-select" value={selCourse}
                onChange={e => { setSelCourse(e.target.value); setStuList([]) }}>
                <option value="">Select course…</option>
                {courses.map(c => <option key={c.course_id} value={c.course_id}>{c.course_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Exam Type</label>
              <select className="form-select" value={examType} onChange={e => setExamType(e.target.value)}>
                {['Midterm','Final','Assignment','Quiz','Practical'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Max Marks</label>
              <input className="form-input" type="number" min={1} value={maxMarks}
                onChange={e => setMaxMarks(Number(e.target.value))} />
            </div>
          </div>

          <div className="flex gap-8" style={{ marginBottom:16 }}>
            <button className="btn btn-outline" disabled={!selCourse || loadingStu} onClick={loadStudents}>
              {loadingStu ? 'Loading…' : 'Load Students'}
            </button>
            <button className="btn btn-outline" onClick={() => { setEnterMode(false); setStuList([]) }}>Cancel</button>
          </div>

          {stuList.length > 0 && (
            <>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>#</th><th>Student</th><th>Marks (out of {maxMarks})</th></tr>
                  </thead>
                  <tbody>
                    {stuList.map((s, i) => (
                      <tr key={s.student_id}>
                        <td style={{ color:'var(--text-muted)' }}>{i+1}</td>
                        <td>{s.name}</td>
                        <td>
                          <input
                            className="form-input"
                            type="number" min={0} max={maxMarks}
                            style={{ maxWidth:100 }}
                            value={s.marks}
                            onChange={e => setMark(i, e.target.value)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop:16 }}>
                <button id="save-results-btn" className="btn btn-primary" disabled={saving} onClick={handleSave}>
                  {saving ? 'Saving…' : 'Save Marks'}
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
              <span className="modal-title">Edit Marks</span>
              <button className="modal-close" onClick={() => setEditRec(null)}>×</button>
            </div>
            <div className="form-group">
              <label className="form-label">Marks Obtained (max {editRec.max_marks})</label>
              <input className="form-input" type="number" min={0} max={editRec.max_marks}
                value={editMarks} onChange={e => setEditMarks(e.target.value)} />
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
