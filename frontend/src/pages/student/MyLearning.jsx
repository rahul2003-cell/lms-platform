import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { enrollmentAPI } from '../../services/api'
import { Pagination, Loading, EmptyState } from '../../components/common'
import { GraduationCap, Clock, PlayCircle, ChevronRight } from 'lucide-react'

export default function MyLearning() {
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [meta, setMeta] = useState({ totalPages:0 })
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await enrollmentAPI.getMy({ page, size:12 })
      setCourses(data.content); setMeta(data)
    } finally { setLoading(false) }
  }, [page])

  useEffect(() => { load() }, [load])

  function goToCourse(c) {
    const firstLesson = c.modules?.[0]?.lessons?.[0]
    if (firstLesson) navigate(`/courses/${c.id}/lessons/${firstLesson.id}`)
  }

  return (
    <div>
      <div className="page-header"><h1>My Learning</h1><p>Continue where you left off</p></div>

      {loading ? <Loading/> : courses.length===0 ? (
        <EmptyState icon={GraduationCap} title="No enrollments yet" desc="Browse the catalog and enroll in a course"
          action={<a href="/catalog" className="btn btn-primary"><PlayCircle size={16}/>Browse Courses</a>}/>
      ) : (
        <>
          <div className="courses-grid">
            {courses.map(c => (
              <div className="course-card" key={c.id} style={{ cursor:'pointer' }} onClick={()=>goToCourse(c)}>
                <div className="course-thumb">
                  {c.thumbnailUrl ? <img src={c.thumbnailUrl} alt={c.title}/> : (
                    <div className="course-thumb-placeholder" style={{ background:'linear-gradient(135deg,#4F46E5,#7C3AED)' }}>
                      <GraduationCap size={40} color="rgba(255,255,255,.4)"/>
                    </div>
                  )}
                  {c.progressPercent === 100 && (
                    <div style={{ position:'absolute', inset:0, background:'rgba(16,185,129,.85)', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:8 }}>
                      <GraduationCap size={36} color="#fff"/>
                      <span style={{ color:'#fff', fontWeight:700, fontSize:'.9rem' }}>Completed!</span>
                    </div>
                  )}
                </div>
                <div className="course-body">
                  <div className="course-title">{c.title}</div>
                  <div style={{ marginTop:'auto' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'.8rem', color:'var(--gray-500)', marginBottom:6 }}>
                      <span>{c.progressPercent || 0}% complete</span>
                      <span style={{ display:'flex', alignItems:'center', gap:4 }}><Clock size={12}/>{c.durationHours}h</span>
                    </div>
                    <div className="progress-bar-wrap">
                      <div className="progress-bar" style={{ width:`${c.progressPercent||0}%` }}/>
                    </div>
                  </div>
                </div>
                <div className="course-footer">
                  <span style={{ fontSize:'.8rem', color:'var(--gray-400)' }}>by {c.instructor?.fullName}</span>
                  <button className="btn btn-primary btn-sm">
                    <PlayCircle size={13}/>Continue<ChevronRight size={13}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage}/>
        </>
      )}
    </div>
  )
}
