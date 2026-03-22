import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { courseAPI, enrollmentAPI, assignmentAPI } from '../../services/api'
import { Loading } from '../../components/common'
import { CheckCircle, ChevronLeft, ChevronRight, BookOpen, Video, ClipboardList, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LessonViewer() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [activeLesson, setActiveLesson] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [submissionText, setSubmissionText] = useState('')
  const [completing, setCompleting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    courseAPI.getById(courseId).then(({ data }) => {
      setCourse(data)
      const allLessons = data.modules?.flatMap(m => m.lessons || []) || []
      const lesson = allLessons.find(l => l.id == lessonId) || allLessons[0]
      setActiveLesson(lesson)
    }).finally(() => setLoading(false))
  }, [courseId, lessonId])

  useEffect(() => {
    if (activeLesson?.lessonType === 'ASSIGNMENT') {
      assignmentAPI.getByCourse(courseId).then(({ data }) => setAssignments(data))
    }
  }, [activeLesson, courseId])

  async function markComplete() {
    setCompleting(true)
    try {
      const { data } = await enrollmentAPI.completeLesson(activeLesson.id)
      toast.success(`Lesson complete! Course progress: ${data.progressPercent}%`)
      courseAPI.getById(courseId).then(({ data }) => setCourse(data))
    } catch(err) {
      toast.error(err.response?.data?.message || 'Error')
    } finally { setCompleting(false) }
  }

  async function handleSubmit(assignmentId) {
    setSubmitting(true)
    try {
      await assignmentAPI.submit(assignmentId, { content: submissionText })
      toast.success('Assignment submitted!'); setSubmissionText('')
    } catch(err) { toast.error(err.response?.data?.message || 'Submission failed') }
    finally { setSubmitting(false) }
  }

  function navigateLesson(dir) {
    const allLessons = course?.modules?.flatMap(m => m.lessons || []) || []
    const idx = allLessons.findIndex(l => l.id == activeLesson.id)
    const next = allLessons[idx + dir]
    if (next) navigate(`/courses/${courseId}/lessons/${next.id}`)
  }

  const typeIcon = { VIDEO:<Video size={14}/>, TEXT:<BookOpen size={14}/>, ASSIGNMENT:<ClipboardList size={14}/>, QUIZ:<ClipboardList size={14}/> }
  const allLessons = course?.modules?.flatMap(m => m.lessons || []) || []
  const currentIdx = allLessons.findIndex(l => l.id == activeLesson?.id)

  if (loading) return <Loading/>

  return (
    <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:0, height:'calc(100vh - var(--header-height))', overflow:'hidden' }}>
      {/* Sidebar */}
      <div style={{ background:'#fff', borderRight:'1px solid var(--gray-200)', overflowY:'auto', padding:'16px 0' }}>
        <div style={{ padding:'0 16px 12px', fontWeight:700, fontSize:'.8125rem', color:'var(--gray-500)', textTransform:'uppercase', letterSpacing:'.05em' }}>
          {course?.title}
        </div>
        <div style={{ padding:'0 16px 8px' }}>
          <div style={{ fontSize:'.75rem', color:'var(--gray-400)', marginBottom:4 }}>{course?.progressPercent || 0}% complete</div>
          <div className="progress-bar-wrap"><div className="progress-bar" style={{ width:`${course?.progressPercent||0}%` }}/></div>
        </div>
        {course?.modules?.map((mod, mi) => (
          <div key={mod.id} style={{ marginTop:8 }}>
            <div style={{ padding:'8px 16px', fontSize:'.75rem', fontWeight:700, color:'var(--gray-500)', textTransform:'uppercase', letterSpacing:'.05em', background:'var(--gray-50)', borderTop:'1px solid var(--gray-100)', borderBottom:'1px solid var(--gray-100)' }}>
              {mi+1}. {mod.title}
            </div>
            {mod.lessons?.map((lesson, li) => (
              <div key={lesson.id}
                onClick={() => navigate(`/courses/${courseId}/lessons/${lesson.id}`)}
                style={{ padding:'10px 16px', display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:'.8125rem',
                  background: lesson.id == activeLesson?.id ? 'var(--gray-100)' : 'transparent',
                  borderLeft: lesson.id == activeLesson?.id ? '3px solid var(--primary)' : '3px solid transparent',
                  transition:'all .15s' }}>
                <span style={{ color: lesson.isCompleted ? 'var(--success)' : 'var(--gray-400)', flexShrink:0 }}>
                  {lesson.isCompleted ? <CheckCircle size={14}/> : typeIcon[lesson.lessonType]}
                </span>
                <span style={{ flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                  color: lesson.id == activeLesson?.id ? 'var(--gray-900)' : 'var(--gray-600)',
                  fontWeight: lesson.id == activeLesson?.id ? 600 : 400 }}>
                  {lesson.title}
                </span>
                {lesson.durationMinutes > 0 && <span style={{ color:'var(--gray-400)', fontSize:'.7rem', flexShrink:0 }}>{lesson.durationMinutes}m</span>}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Content */}
      <div style={{ overflowY:'auto', display:'flex', flexDirection:'column' }}>
        {activeLesson ? (
          <>
            <div style={{ padding:'28px 40px', flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
                <span style={{ color:'var(--primary)' }}>{typeIcon[activeLesson.lessonType]}</span>
                <h2 style={{ margin:0 }}>{activeLesson.title}</h2>
                {activeLesson.isCompleted && <span className="badge badge-success"><CheckCircle size={12}/>Complete</span>}
              </div>

              {activeLesson.lessonType === 'VIDEO' && activeLesson.videoUrl && (
                <div style={{ marginBottom:24, borderRadius:'var(--radius-lg)', overflow:'hidden', background:'#000', aspectRatio:'16/9' }}>
                  <iframe src={activeLesson.videoUrl} width="100%" height="100%" frameBorder="0" allowFullScreen style={{ display:'block' }}/>
                </div>
              )}

              {activeLesson.content && (
                <div style={{ lineHeight:1.8, color:'var(--gray-700)', fontSize:'1rem', maxWidth:800 }}
                  dangerouslySetInnerHTML={{ __html: activeLesson.content }}/>
              )}

              {activeLesson.lessonType === 'ASSIGNMENT' && (
                <div style={{ marginTop:24, background:'var(--gray-50)', border:'1px solid var(--gray-200)', borderRadius:'var(--radius-lg)', padding:24 }}>
                  <h3 style={{ marginBottom:12 }}>Assignment Submission</h3>
                  {assignments.filter(a => a.lessonId == activeLesson.id).map(assignment => (
                    <div key={assignment.id}>
                      <p style={{ marginBottom:12 }}>{assignment.description}</p>
                      {assignment.mySubmission ? (
                        <div className="alert alert-success">
                          ✅ Submitted — Score: {assignment.mySubmission.score != null ? `${assignment.mySubmission.score}/${assignment.maxScore}` : 'Not graded yet'}
                          {assignment.mySubmission.feedback && <p style={{ marginTop:8, color:'inherit' }}>{assignment.mySubmission.feedback}</p>}
                        </div>
                      ) : (
                        <>
                          <textarea className="form-control" rows={5} placeholder="Write your answer here…" value={submissionText} onChange={e=>setSubmissionText(e.target.value)} style={{ marginBottom:12 }}/>
                          <button className="btn btn-primary" onClick={()=>handleSubmit(assignment.id)} disabled={submitting||!submissionText.trim()}>
                            {submitting?'Submitting…':'Submit Assignment'}
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Nav bar */}
            <div style={{ padding:'16px 40px', borderTop:'1px solid var(--gray-200)', display:'flex', justifyContent:'space-between', alignItems:'center', background:'#fff' }}>
              <button className="btn btn-secondary" onClick={()=>navigateLesson(-1)} disabled={currentIdx===0}>
                <ChevronLeft size={16}/>Previous
              </button>
              {!activeLesson.isCompleted ? (
                <button className="btn btn-primary" onClick={markComplete} disabled={completing}>
                  <CheckCircle size={15}/>{completing?'Marking…':'Mark Complete'}
                </button>
              ) : (
                <span className="badge badge-success" style={{ padding:'8px 16px' }}><CheckCircle size={14}/>Completed</span>
              )}
              <button className="btn btn-secondary" onClick={()=>navigateLesson(1)} disabled={currentIdx===allLessons.length-1}>
                Next<ChevronRight size={16}/>
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:12 }}>
            <Lock size={40} color="var(--gray-300)"/>
            <p>Select a lesson to begin</p>
          </div>
        )}
      </div>
    </div>
  )
}
