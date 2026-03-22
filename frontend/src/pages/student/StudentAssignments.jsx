import { useState, useEffect, useCallback } from 'react'
import { assignmentAPI } from '../../services/api'
import { Pagination, StatusBadge, Loading, EmptyState } from '../../components/common'
import { ClipboardList } from 'lucide-react'

export default function StudentAssignments() {
  const [submissions, setSubmissions] = useState([])
  const [meta, setMeta] = useState({ totalPages:0 })
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await assignmentAPI.getMySubmissions({ page, size:10 })
      setSubmissions(data.content); setMeta(data)
    } finally { setLoading(false) }
  }, [page])

  useEffect(() => { load() }, [load])

  return (
    <div>
      <div className="page-header"><h1>My Assignments</h1><p>Track your submissions and grades</p></div>
      <div className="card">
        <div className="table-wrapper">
          {loading ? <Loading/> : submissions.length===0 ? (
            <EmptyState icon={ClipboardList} title="No submissions yet" desc="Submit assignments from your enrolled courses"/>
          ) : (
            <table>
              <thead><tr><th>Assignment</th><th>Submitted</th><th>Status</th><th>Score</th><th>Feedback</th><th>Late</th></tr></thead>
              <tbody>
                {submissions.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight:600 }}>{s.assignmentTitle}</td>
                    <td style={{ fontSize:'.85rem', color:'var(--gray-500)' }}>{new Date(s.submittedAt).toLocaleDateString()}</td>
                    <td><StatusBadge status={s.status}/></td>
                    <td>{s.score != null ? <span style={{ fontWeight:700 }}>{s.score}<span style={{ color:'var(--gray-400)', fontWeight:400 }}>/{s.maxScore}</span></span> : <span style={{ color:'var(--gray-400)' }}>Pending</span>}</td>
                    <td style={{ fontSize:'.85rem', color:'var(--gray-500)', maxWidth:200 }}>{s.feedback || '—'}</td>
                    <td>{s.isLate ? <span className="badge badge-warning">Late</span> : <span className="badge badge-success">On Time</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage}/>
      </div>
    </div>
  )
}
