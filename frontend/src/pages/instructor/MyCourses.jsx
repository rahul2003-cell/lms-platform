import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { courseAPI } from '../../services/api'
import { Pagination, StatusBadge, Loading, EmptyState } from '../../components/common'
import { BookOpen, Plus, Pencil, Trash2, Clock, Users, Settings } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MyCourses() {
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [meta, setMeta] = useState({ totalPages:0 })
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await courseAPI.getMy({ search, page, size:12 })
      setCourses(data.content); setMeta(data)
    } finally { setLoading(false) }
  }, [search, page])

  useEffect(() => { load() }, [load])

  async function handleDelete(id) {
    if (!confirm('Delete this course?')) return
    try { await courseAPI.delete(id); toast.success('Deleted'); load() }
    catch { toast.error('Could not delete') }
  }

  async function handleCreate() {
    try {
      const { data } = await courseAPI.create({ title:'Untitled Course', status:'DRAFT', difficulty:'BEGINNER', isFree:true, durationHours:0 })
      navigate(`/instructor/courses/${data.id}/build`)
    } catch { toast.error('Could not create course') }
  }

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div><h1>My Courses</h1><p>Create and manage your courses</p></div>
        <button className="btn btn-primary" onClick={handleCreate}><Plus size={16}/>New Course</button>
      </div>

      <div className="search-box" style={{ maxWidth:400 }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg><input placeholder="Search your courses…" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/></div>

      {loading ? <Loading/> : courses.length===0 ? (
        <EmptyState icon={BookOpen} title="No courses yet" desc="Create your first course and start teaching"
          action={<button className="btn btn-primary" onClick={handleCreate}><Plus size={16}/>Create Course</button>}/>
      ) : (
        <div className="courses-grid">
          {courses.map(c => (
            <div className="course-card" key={c.id}>
              <div className="course-thumb">
                {c.thumbnailUrl ? <img src={c.thumbnailUrl} alt={c.title}/> : (
                  <div className="course-thumb-placeholder">
                    <BookOpen size={40} color="rgba(255,255,255,.5)"/>
                  </div>
                )}
                <div className="course-status-badge"><StatusBadge status={c.status}/></div>
              </div>
              <div className="course-body">
                <div className="course-title">{c.title}</div>
                <div className="course-desc">{c.shortDescription || 'No description yet.'}</div>
                <div className="course-meta">
                  <span><Clock size={13}/>{c.durationHours}h</span>
                  <span><Users size={13}/>{c.totalEnrolled} students</span>
                  <span className="badge badge-gray" style={{ fontSize:'.7rem' }}>{c.difficulty}</span>
                </div>
              </div>
              <div className="course-footer">
                <span style={{ fontSize:'.8rem', color:'var(--gray-400)' }}>{new Date(c.createdAt).toLocaleDateString()}</span>
                <div style={{ display:'flex', gap:6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={()=>navigate(`/instructor/courses/${c.id}/build`)}>
                    <Settings size={14}/>Build
                  </button>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>handleDelete(c.id)} style={{ color:'var(--danger)' }}>
                    <Trash2 size={14}/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage}/>
    </div>
  )
}
