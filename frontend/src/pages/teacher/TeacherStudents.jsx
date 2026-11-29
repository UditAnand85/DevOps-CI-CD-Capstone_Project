import { useEffect, useState, useRef } from 'react'
import {
  teacherGetStudents, teacherAddStudent,
  teacherUpdateStudent, teacherDeleteStudent,
  teacherImportStudents,
} from '../../api'

const EMPTY = { first_name:'', last_name:'', email:'', username:'', current_semester:1 }

export default function TeacherStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [modal, setModal]       = useState(null) // null | 'add' | 'edit'
  const [form, setForm]         = useState(EMPTY)
  const [editId, setEditId]     = useState(null)
  const [saving, setSaving]     = useState(false)
  const [search, setSearch]     = useState('')
  const [importModal, setImportModal] = useState(false)
  const [importFile, setImportFile]   = useState(null)
  const [importing, setImporting]     = useState(false)
  const [importResult, setImportResult] = useState(null)
  const [dragOver, setDragOver]       = useState(false)
  const fileInputRef = useRef(null)

  async function load() {
    setLoading(true)
    try {
      const res = await teacherGetStudents()
      setStudents(res.data || [])
    } catch { setError('Failed to load students.') }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function openAdd()       { setForm(EMPTY); setEditId(null); setModal('add') }
  function openEdit(s)     { setForm({ ...s, password:'' }); setEditId(s.student_id); setModal('edit') }
  function closeModal()    { setModal(null) }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      if (modal === 'add') {
        await teacherAddStudent(form)
      } else {
        const payload = { ...form }
        if (!payload.password) delete payload.password
        await teacherUpdateStudent(editId, payload)
      }
      closeModal()
      load()
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Save failed.')
    }
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this student?')) return
    try {
      await teacherDeleteStudent(id)
      load()
    } catch { alert('Delete failed.') }
  }

  function openImportModal() {
    setImportFile(null)
    setImportResult(null)
    setImportModal(true)
  }

  function handleFileDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) setImportFile(file)
  }

  function handleFileSelect(e) {
    const file = e.target.files[0]
    if (file) setImportFile(file)
  }

  async function handleImport() {
    if (!importFile) return
    setImporting(true)
    setImportResult(null)
    try {
      const formData = new FormData()
      formData.append('file', importFile)
      const res = await teacherImportStudents(formData)
      setImportResult(res.data)
      load()
    } catch (err) {
      setImportResult({ error: err.response?.data?.error || 'Import failed.' })
    }
    setImporting(false)
  }

  function downloadSampleCSV() {
    const csv = 'first_name,last_name,email,username,current_semester\nJohn,Doe,john.doe@example.com,johndoe,1\nJane,Smith,jane.smith@example.com,janesmith,2\n'
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample_students.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = students.filter(s =>
    `${s.first_name} ${s.last_name} ${s.email} ${s.username}`.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Students</h1>
        <p>Manage all registered students</p>
      </div>


      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="toolbar">
          <input
            id="student-search"
            className="form-input"
            style={{ maxWidth:260 }}
            placeholder="Search students…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="toolbar-spacer" />
          <button id="import-student-btn" className="btn btn-outline" onClick={openImportModal} style={{ marginRight: 8 }}>📁 Import CSV/Excel</button>
          <button id="add-student-btn" className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <p>No students found.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Username</th>
                  <th>Semester</th>
                  <th>Account</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.student_id}>
                    <td style={{ color:'var(--text-muted)' }}>{i + 1}</td>
                    <td>{s.first_name} {s.last_name}</td>
                    <td>{s.email}</td>
                    <td style={{ color:'var(--text-muted)' }}>{s.username}</td>
                    <td>Sem {s.current_semester}</td>
                    <td>{s.must_change_password ? 'Setup pending' : 'Active'}</td>
                    <td>
                      <div className="flex gap-8">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(s.student_id)}>Delete</button>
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
              <span className="modal-title">{modal === 'add' ? 'Add Student' : 'Edit Student'}</span>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <form onSubmit={handleSave} autoComplete="off">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input className="form-input" required value={form.first_name} autoComplete="off"
                    onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input className="form-input" required value={form.last_name} autoComplete="off"
                    onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" required value={form.email} autoComplete="off"
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input className="form-input" required value={form.username} autoComplete="off"
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
                </div>
                {modal === 'edit' && <div className="form-group">
                  <label className="form-label">Password reset (optional)</label>
                  <input className="form-input" type="password"
                    autoComplete="new-password"
                    required={modal === 'add'}
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                </div>}
              </div>
              <div className="form-group">
                <label className="form-label">Current Semester</label>
                <select className="form-select" value={form.current_semester}
                  onChange={e => setForm(f => ({ ...f, current_semester: Number(e.target.value) }))}>
                  {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
                <small style={{ color: 'var(--text-muted)' }}>Changing the semester automatically updates this student's course enrollments.</small>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button type="submit"  className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : modal === 'add' ? 'Add Student' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {importModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <span className="modal-title">Import Students</span>
              <button className="modal-close" onClick={() => setImportModal(false)}>×</button>
            </div>
            <div style={{ padding: '20px 24px' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: 12, fontSize: 13 }}>
                Upload a <strong>.csv</strong> or <strong>.xlsx</strong> file with columns:
                <code style={{ display: 'block', marginTop: 6, padding: 8, background: 'var(--bg-secondary)', borderRadius: 6, fontSize: 12 }}>
                  first_name, last_name, email, username, current_semester
                </code>
              </p>

              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${dragOver ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 10,
                  padding: '32px 20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: dragOver ? 'rgba(99,102,241,0.06)' : 'var(--bg-secondary)',
                  transition: 'all .2s',
                  marginBottom: 16,
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                {importFile ? (
                  <div>
                    <div style={{ fontSize: 28, marginBottom: 6 }}>📄</div>
                    <p style={{ fontWeight: 600 }}>{importFile.name}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>{(importFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 28, marginBottom: 6 }}>📂</div>
                    <p style={{ fontWeight: 500 }}>Drop file here or click to browse</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>CSV or Excel (.xlsx) — max 5 MB</p>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="btn btn-link"
                onClick={downloadSampleCSV}
                style={{ fontSize: 12, padding: 0, marginBottom: 12, color: 'var(--primary)' }}
              >
                ⬇ Download sample CSV template
              </button>

              {importResult && (
                <div style={{
                  padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 13,
                  background: importResult.error ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
                  color: importResult.error ? '#ef4444' : '#22c55e',
                  border: `1px solid ${importResult.error ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
                }}>
                  {importResult.error ? (
                    <p>❌ {importResult.error}</p>
                  ) : (
                    <div>
                      <p>✅ <strong>{importResult.inserted}</strong> student(s) imported successfully.</p>
                      <p style={{ marginTop: 6 }}>Students can use New here to check enrollment and choose a password.</p>

                      {importResult.errors?.length > 0 && (
                        <div style={{ marginTop: 6 }}>
                          <p style={{ color: '#ef4444' }}>⚠ {importResult.errors.length} row(s) failed:</p>
                          <ul style={{ marginLeft: 16, marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>
                            {importResult.errors.slice(0, 5).map((e, i) => (
                              <li key={i}>{e.row?.username || e.row?.email || 'row'}: {e.reason}</li>
                            ))}
                            {importResult.errors.length > 5 && <li>…and {importResult.errors.length - 5} more</li>}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setImportModal(false)}>Close</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!importFile || importing}
                onClick={handleImport}
              >
                {importing ? 'Importing…' : 'Import Students'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
