import { useState, useEffect, useCallback } from 'react'
import { courseAPI, enrollmentAPI } from '../../services/api'
import { Pagination, Loading, EmptyState } from '../../components/common'
import { BookOpen, Clock, Users, Star, Plus, CheckCircle, Search } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CourseCatalog() {
  const [courses, setCourses] = useState([])
  const [meta, setMeta] = useState({ totalPages:0 })
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState({})

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await courseAPI.getAll({ search, difficulty:difficulty||undefined, status:'PUBLISHED', page, size:12 })
      setCourses(data.content); setMeta(data)
    } finally { setLoading(false) }
  }, [search, difficulty, page])

  useEffect(() => { load() }, [load])

  async function handleEnroll(courseId) {
    setEnrolling(e => ({...e, [courseId]: true}))
    try {
      await enrollmentAPI.enroll(courseId)
      toast.success('Enrolled successfully!')
      load()
    } catch(err) {
      toast.error(err.response?.data?.message || 'Enrollment failed')
    } finally {
      setEnrolling(e => ({...e, [courseId]: false}))
    }
  }

  const diffColor = { BEGINNER:'badge-success', INTERMEDIATE:'badge-warning', ADVANCED:'badge-danger' }

  return (
    <div>
      <div className="page-header"><h1>Course Catalog</h1><p>Explore all available courses</p></div>

      <div className="card" style={{ marginBottom:24 }}>
        <div className="card-body" style={{ padding:'16px 20px', display:'flex', gap:12, flexWrap:'wrap' }}>
          <div className="search-box" style={{ flex:1, minWidth:220 }}>
            <Search size={16} color="var(--gray-400)" />
            <input placeholder="Search courses…" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/>
          </div>
          <select className="form-control" style={{ width:160 }} value={difficulty} onChange={e=>{setDifficulty(e.target.value);setPage(0)}}>
            <option value="">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>
      </div>

      {loading ? <Loading/> : courses.length===0 ? (
        <EmptyState icon={BookOpen} title="No courses available" desc="Check back later for new courses"/>
      ) : (
        <>
          <div className="courses-grid">
            {courses.map(c => (
              <div className="course-card" key={c.id}>
                <div className="course-thumb">
                  {c.thumbnailUrl ? <img src={c.thumbnailUrl} alt={c.title}/> : (
                    <div className="course-thumb-placeholder" style={{ background:`linear-gradient(135deg, #4F46E5, #7C3AED)` }}>
                      <BookOpen size={40} color="rgba(255,255,255,.4)"/>
                    </div>
                  )}
                </div>
                <div className="course-body">
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                    <span className={`badge ${diffColor[c.difficulty]||'badge-gray'}`} style={{ fontSize:'.7rem' }}>{c.difficulty}</span>
                    {c.isFree ? <span className="badge badge-success" style={{ fontSize:'.7rem' }}>FREE</span> : <span style={{ fontWeight:700, color:'var(--gray-800)', fontSize:'.9rem' }}>${c.price}</span>}
                  </div>
                  <div className="course-title">{c.title}</div>
                  <div className="course-desc">{c.shortDescription}</div>
                  <div className="course-meta">
                    <span><Clock size={12}/>{c.durationHours}h</span>
                    <span><Users size={12}/>{c.totalEnrolled}</span>
                    {c.ratingAvg > 0 && <span><Star size={12} fill="currentColor" color="#F59E0B"/>{c.ratingAvg?.toFixed(1)}</span>}
                  </div>
                </div>
                <div className="course-footer">
                  <div style={{ fontSize:'.8rem', color:'var(--gray-400)' }}>
                    by {c.instructor?.fullName}
                  </div>
                  {c.isEnrolled ? (
                    <span className="badge badge-success"><CheckCircle size={12}/>Enrolled</span>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={()=>handleEnroll(c.id)} disabled={enrolling[c.id]}>
                      <Plus size={13}/>{enrolling[c.id]?'Enrolling…':'Enroll'}
                    </button>
                  )}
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
