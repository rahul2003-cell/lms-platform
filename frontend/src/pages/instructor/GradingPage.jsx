import { useState, useEffect, useCallback } from 'react'
import { courseAPI, assignmentAPI } from '../../services/api'
import { Modal, Pagination, StatusBadge, Loading, EmptyState } from '../../components/common'
import { ClipboardList, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function GradingPage() {
  const [courses, setCourses] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [assignments, setAssignments] = useState([])
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [subMeta, setSubMeta] = useState({ totalPages:0 })
  const [subPage, setSubPage] = useState(0)
  const [loading, setLoading] = useState(false)
  const [modal, setModal] = useState(null)
  const [gradeForm, setGradeForm] = useState({ score:'', feedback:'' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    courseAPI.getMy({ page:0, size:50 }).then(({ data }) => setCourses(data.content))
  }, [])

  useEffect(() => {
    if (!selectedCourse) return
    assignmentAPI.getByCourse(selectedCourse).then(({ data }) => { setAssignments(data); setSelectedAssignment(null); setSubmissions([]) })
  }, [selectedCourse])

  const loadSubmissions = useCallback(async () => {
    if (!selectedAssignment) return
    setLoading(true)
    try {
      const { data } = await assignmentAPI.getSubmissions(selectedAssignment, { page:subPage, size:10 })
      setSubmissions(data.content); setSubMeta(data)
    } finally { setLoading(false) }
  }, [selectedAssignment, subPage])

  useEffect(() => { loadSubmissions() }, [loadSubmissions])

  async function handleGrade(e) {
    e.preventDefault(); setSaving(true)
    try {
      await assignmentAPI.grade(modal.submissionId, { score:parseInt(gradeForm.score), feedback:gradeForm.feedback })
      toast.success('Graded successfully'); setModal(null); loadSubmissions()
    } catch(err) { toast.error(err.response?.data?.message || 'Grading failed') }
    finally { setSaving(false) }
  }

  function openGrade(sub) {
    setModal({ submissionId: sub.id, maxScore: sub.maxScore, studentName: sub.student?.fullName })
    setGradeForm({ score: sub.score ?? '', feedback: sub.feedback ?? '' })
  }

  return (
    <div>
      <div className="page-header"><h1>Grading</h1><p>Review and grade student submissions</p></div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:24 }}>
        <div className="form-group" style={{ marginBottom:0 }}>
          <label className="form-label">Course</label>
          <select className="form-control" value={selectedCourse} onChange={e=>setSelectedCourse(e.target.value)}>
            <option value="">— Select a course —</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom:0 }}>
          <label className="form-label">Assignment</label>
          <select className="form-control" value={selectedAssignment||''} onChange={e=>setSelectedAssignment(e.target.value)} disabled={!assignments.length}>
            <option value="">— Select an assignment —</option>
            {assignments.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Submissions {selectedAssignment && <span style={{ fontWeight:400, color:'var(--gray-400)', fontSize:'.9rem' }}>— {assignments.find(a=>a.id==selectedAssignment)?.title}</span>}</h3>
        </div>
        <div className="table-wrapper">
          {!selectedAssignment ? (
            <div style={{ padding:40, textAlign:'center', color:'var(--gray-400)' }}>Select a course and assignment to see submissions</div>
          ) : loading ? <Loading/> : submissions.length===0 ? (
            <EmptyState icon={ClipboardList} title="No submissions yet" desc="Students haven't submitted yet"/>
          ) : (
            <table>
              <thead><tr><th>Student</th><th>Submitted</th><th>Status</th><th>Score</th><th>Late</th><th>Actions</th></tr></thead>
              <tbody>
                {submissions.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight:600 }}>{s.student?.fullName}</div>
                      <div style={{ fontSize:'.75rem', color:'var(--gray-400)' }}>{s.student?.email}</div>
                    </td>
                    <td style={{ fontSize:'.85rem', color:'var(--gray-500)' }}>{new Date(s.submittedAt).toLocaleString()}</td>
                    <td><StatusBadge status={s.status}/></td>
                    <td>{s.score != null ? <span style={{ fontWeight:700 }}>{s.score}<span style={{ color:'var(--gray-400)', fontWeight:400 }}>/{s.maxScore}</span></span> : <span style={{ color:'var(--gray-400)' }}>–</span>}</td>
                    <td>{s.isLate ? <span className="badge badge-warning">Late</span> : <span className="badge badge-success">On Time</span>}</td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={()=>openGrade(s)}>
                        <CheckCircle size={14}/>{s.status==='SUBMITTED'?'Grade':'Re-grade'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={subPage} totalPages={subMeta.totalPages} onPageChange={setSubPage}/>
      </div>

      <Modal open={!!modal} onClose={()=>setModal(null)} title={`Grade — ${modal?.studentName}`}>
        <form onSubmit={handleGrade}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Score (out of {modal?.maxScore})</label>
              <input className="form-control" type="number" min={0} max={modal?.maxScore} value={gradeForm.score}
                onChange={e=>setGradeForm(f=>({...f,score:e.target.value}))} required/>
            </div>
            <div className="form-group">
              <label className="form-label">Feedback</label>
              <textarea className="form-control" rows={4} value={gradeForm.feedback}
                onChange={e=>setGradeForm(f=>({...f,feedback:e.target.value}))} placeholder="Optional feedback for the student…"/>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':'Submit Grade'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
