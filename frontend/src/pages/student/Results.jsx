import { useEffect, useState } from 'react'
import { getResults } from '../../api'

export default function Results() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    getResults()
      .then(res => setResults(res.data || []))
      .catch(() => setError('Failed to load results. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  // Group by course
  const byCourse = results.reduce((acc, r) => {
    const key = r.course_name || r.course_id
    if (!acc[key]) acc[key] = []
    acc[key].push(r)
    return acc
  }, {})

  if (loading) return <div className="loader-wrap"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Results</h1>
        <p>Your marks and exam results</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {!error && results.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>No results available yet.</p>
        </div>
      )}

      {Object.entries(byCourse).map(([courseName, rows]) => {
        const totalObtained = rows.reduce((s, r) => s + Number(r.marks_obtained), 0)
        const totalMax      = rows.reduce((s, r) => s + Number(r.max_marks), 0)
        const pct = totalMax ? Math.round((totalObtained / totalMax) * 100) : 0

        return (
          <div key={courseName} className="card">
            <div className="card-title">
              <span>📚</span>
              {courseName}
              <span
                className="badge"
                style={{
                  marginLeft:'auto',
                  background: pct >= 40 ? 'rgba(76,175,80,0.1)' : 'rgba(224,85,85,0.1)',
                  color: pct >= 40 ? 'var(--success)' : 'var(--danger)',
                  border: `1px solid ${pct >= 40 ? 'rgba(76,175,80,0.3)' : 'rgba(224,85,85,0.3)'}`,
                  fontSize: 13,
                }}
              >
                {pct}%
              </span>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Exam Type</th>
                    <th>Marks Obtained</th>
                    <th>Max Marks</th>
                    <th>Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => {
                    const rowPct = Math.round((r.marks_obtained / r.max_marks) * 100)
                    return (
                      <tr key={r.result_id}>
                        <td>{r.exam_type}</td>
                        <td>{r.marks_obtained}</td>
                        <td>{r.max_marks}</td>
                        <td>
                          <span
                            style={{
                              color: rowPct >= 40 ? 'var(--success)' : 'var(--danger)',
                              fontWeight: 600,
                            }}
                          >
                            {rowPct}%
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                  <tr style={{ background:'var(--bg-3)' }}>
                    <td style={{ fontWeight:600 }}>Total</td>
                    <td style={{ fontWeight:600 }}>{totalObtained}</td>
                    <td style={{ fontWeight:600 }}>{totalMax}</td>
                    <td style={{ fontWeight:700, color: pct >= 40 ? 'var(--success)' : 'var(--danger)' }}>{pct}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
