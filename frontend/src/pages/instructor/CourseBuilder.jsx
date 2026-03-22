import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { courseAPI, assignmentAPI } from '../../services/api'
import { Modal, Loading } from '../../components/common'
import { Plus, ChevronDown, ChevronRight, Pencil, Trash2, ArrowLeft, Save, BookOpen, Video, ClipboardList } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CourseBuilder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState({})
  const [modal, setModal] = useState(null) // {type:'module'|'lesson'|'assignment'|'courseEdit', data?}

  useEffect(() => { loadCourse() }, [id])

  async function loadCourse() {
    setLoading(true)
    try { const { data } = await courseAPI.getById(id); setCourse(data) }
    finally { setLoading(false) }
  }

  function toggleModule(mid) { setExpanded(e => ({...e, [mid]: !e[mid]})) }

  async function saveCourse(fields) {
    setSaving(true)
    try { await courseAPI.update(id, { ...course, ...fields }); toast.success('Saved'); loadCourse() }
    catch { toast.error('Save failed') }
    finally { setSaving(false) }
  }

  async function addModule() {
    const title = prompt('Module title:')
    if (!title) return
    try {
      await courseAPI.createModule(id, { title, orderIndex: (course.modules?.length || 0) })
      toast.success('Module added'); loadCourse()
    } catch { toast.error('Failed') }
  }

  async function deleteModule(mid) {
    if (!confirm('Delete this module and all its lessons?')) return
    try { await courseAPI.deleteModule(mid); toast.success('Module deleted'); loadCourse() }
    catch { toast.error('Failed') }
  }

  async function addLesson(moduleId, moduleLen) {
    const title = prompt('Lesson title:')
    if (!title) return
    try {
      await courseAPI.createLesson(moduleId, { title, orderIndex: moduleLen, lessonType: 'TEXT' })
      toast.success('Lesson added'); loadCourse()
      setExpanded(e => ({...e, [moduleId]: true}))
    } catch { toast.error('Failed') }
  }

  async function deleteLesson(lid) {
    if (!confirm('Delete this lesson?')) return
    try { await courseAPI.deleteLesson(lid); toast.success('Deleted'); loadCourse() }
    catch { toast.error('Failed') }
  }

  const lessonIcon = { VIDEO:<Video size={14}/>, TEXT:<BookOpen size={14}/>, ASSIGNMENT:<ClipboardList size={14}/>, QUIZ:<ClipboardList size={14}/> }

  if (loading) return <Loading/>

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
        <button className="btn btn-ghost btn-icon" onClick={()=>navigate('/instructor/courses')}><ArrowLeft size={18}/></button>
        <div style={{ flex:1 }}>
          <h1 style={{ marginBottom:2 }}>{course?.title}</h1>
          <p style={{ margin:0 }}>Course Builder</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <select className="form-control" style={{ width:140 }} value={course?.status || 'DRAFT'}
            onChange={e=>saveCourse({ status:e.target.value })}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <button className="btn btn-primary" onClick={()=>saveCourse({})} disabled={saving}>
            <Save size={15}/>{saving?'Saving…':'Save'}
          </button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>
        {/* Modules & Lessons */}
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <h3>Curriculum</h3>
            <button className="btn btn-secondary btn-sm" onClick={addModule}><Plus size={14}/>Add Module</button>
          </div>

          {(!course?.modules || course.modules.length === 0) ? (
            <div className="card" style={{ padding:40, textAlign:'center', color:'var(--gray-400)' }}>
              <BookOpen size={40} style={{ marginBottom:12 }}/>
              <p>No modules yet. Add your first module to get started.</p>
            </div>
          ) : course.modules.map((mod, mi) => (
            <div key={mod.id} className="card" style={{ marginBottom:12 }}>
              <div style={{ padding:'14px 18px', display:'flex', alignItems:'center', gap:10, cursor:'pointer', userSelect:'none' }}
                onClick={()=>toggleModule(mod.id)}>
                {expanded[mod.id] ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}
                <div style={{ flex:1 }}>
                  <span style={{ fontWeight:600 }}>Module {mi+1}: {mod.title}</span>
                  <span style={{ marginLeft:10, fontSize:'.75rem', color:'var(--gray-400)' }}>{mod.lessons?.length||0} lessons</span>
                </div>
                <div style={{ display:'flex', gap:4 }} onClick={e=>e.stopPropagation()}>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>addLesson(mod.id, mod.lessons?.length||0)}><Plus size={14}/></button>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>deleteModule(mod.id)} style={{ color:'var(--danger)' }}><Trash2 size={14}/></button>
                </div>
              </div>

              {expanded[mod.id] && (
                <div style={{ borderTop:'1px solid var(--gray-100)', padding:'8px 0' }}>
                  {(!mod.lessons || mod.lessons.length===0) ? (
                    <div style={{ padding:'12px 24px', color:'var(--gray-400)', fontSize:'.875rem' }}>No lessons yet.</div>
                  ) : mod.lessons.map((lesson, li) => (
                    <div key={lesson.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 24px', borderBottom:'1px solid var(--gray-50)' }}>
                      <span style={{ color:'var(--gray-400)' }}>{lessonIcon[lesson.lessonType] || <BookOpen size={14}/>}</span>
                      <span style={{ flex:1, fontSize:'.875rem', fontWeight:500 }}>{li+1}. {lesson.title}</span>
                      <span className="badge badge-gray" style={{ fontSize:'.7rem' }}>{lesson.lessonType}</span>
                      {lesson.isPublished && <span className="badge badge-success" style={{ fontSize:'.7rem' }}>Live</span>}
                      <div style={{ display:'flex', gap:4 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>setModal({type:'lessonEdit', data:lesson})}><Pencil size={13}/></button>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>deleteLesson(lesson.id)} style={{ color:'var(--danger)' }}><Trash2 size={13}/></button>
                      </div>
                    </div>
                  ))}
                  <div style={{ padding:'8px 24px' }}>
                    <button className="btn btn-ghost btn-sm" onClick={()=>addLesson(mod.id, mod.lessons?.length||0)}>
                      <Plus size={13}/>Add Lesson
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Course Settings Panel */}
        <div className="card" style={{ position:'sticky', top:'calc(var(--header-height) + 16px)' }}>
          <div className="card-header"><h3>Course Details</h3></div>
          <div className="card-body">
            <CourseSettingsForm course={course} onSave={saveCourse} saving={saving}/>
          </div>
        </div>
      </div>

      {/* Lesson Edit Modal */}
      {modal?.type === 'lessonEdit' && (
        <LessonEditModal lesson={modal.data} onClose={()=>setModal(null)} onSaved={loadCourse}/>
      )}
    </div>
  )
}

function CourseSettingsForm({ course, onSave, saving }) {
  const [form, setForm] = useState({ title:'', shortDescription:'', difficulty:'BEGINNER', durationHours:0, language:'English', tags:'' })
  useEffect(() => { if (course) setForm({ title:course.title||'', shortDescription:course.shortDescription||'', difficulty:course.difficulty||'BEGINNER', durationHours:course.durationHours||0, language:course.language||'English', tags:course.tags||'' }) }, [course])
  const f = k => e => setForm(p => ({...p, [k]: e.target.value}))
  return (
    <div>
      {[['title','Title'],['shortDescription','Short Description']].map(([k,lbl])=>(
        <div className="form-group" key={k}>
          <label className="form-label">{lbl}</label>
          <input className="form-control" value={form[k]} onChange={f(k)}/>
        </div>
      ))}
      <div className="form-group">
        <label className="form-label">Difficulty</label>
        <select className="form-control" value={form.difficulty} onChange={f('difficulty')}>
          <option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Duration (hours)</label>
        <input className="form-control" type="number" value={form.durationHours} onChange={e=>setForm(p=>({...p,durationHours:parseInt(e.target.value)||0}))}/>
      </div>
      <div className="form-group">
        <label className="form-label">Language</label>
        <input className="form-control" value={form.language} onChange={f('language')}/>
      </div>
      <div className="form-group">
        <label className="form-label">Tags</label>
        <input className="form-control" value={form.tags} onChange={f('tags')} placeholder="react, javascript, web"/>
      </div>
      <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={()=>onSave(form)} disabled={saving}>
        <Save size={15}/>{saving ? 'Saving…' : 'Save Details'}
      </button>
    </div>
  )
}

function LessonEditModal({ lesson, onClose, onSaved }) {
  const [form, setForm] = useState({ title:'', content:'', videoUrl:'', lessonType:'TEXT', durationMinutes:0, isPublished:false, isPreview:false })
  useEffect(() => { if (lesson) setForm({ title:lesson.title||'', content:lesson.content||'', videoUrl:lesson.videoUrl||'', lessonType:lesson.lessonType||'TEXT', durationMinutes:lesson.durationMinutes||0, isPublished:lesson.isPublished||false, isPreview:lesson.isPreview||false }) }, [lesson])
  const [saving, setSaving] = useState(false)
  const f = k => e => setForm(p => ({...p, [k]: e.target.value}))

  async function handleSave() {
    setSaving(true)
    try { await courseAPI.updateLesson(lesson.id, form); toast.success('Lesson saved'); onSaved(); onClose() }
    catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  return (
    <Modal open onClose={onClose} title="Edit Lesson" size="modal-lg">
      <div className="modal-body">
        <div className="form-group">
          <label className="form-label">Title</label>
          <input className="form-control" value={form.title} onChange={f('title')}/>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 16px' }}>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-control" value={form.lessonType} onChange={f('lessonType')}>
              <option value="TEXT">Text</option><option value="VIDEO">Video</option><option value="ASSIGNMENT">Assignment</option><option value="QUIZ">Quiz</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Duration (min)</label>
            <input className="form-control" type="number" value={form.durationMinutes} onChange={e=>setForm(p=>({...p,durationMinutes:parseInt(e.target.value)||0}))}/>
          </div>
        </div>
        {form.lessonType === 'VIDEO' && (
          <div className="form-group">
            <label className="form-label">Video URL</label>
            <input className="form-control" value={form.videoUrl} onChange={f('videoUrl')} placeholder="https://…"/>
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Content</label>
          <textarea className="form-control" rows={6} value={form.content} onChange={f('content')} placeholder="Write lesson content…"/>
        </div>
        <div style={{ display:'flex', gap:24 }}>
          <label style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:'.875rem', fontWeight:500 }}>
            <input type="checkbox" checked={form.isPublished} onChange={e=>setForm(p=>({...p,isPublished:e.target.checked}))}/>
            Published
          </label>
          <label style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:'.875rem', fontWeight:500 }}>
            <input type="checkbox" checked={form.isPreview} onChange={e=>setForm(p=>({...p,isPreview:e.target.checked}))}/>
            Free Preview
          </label>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'Saving…':'Save Lesson'}</button>
      </div>
    </Modal>
  )
}
