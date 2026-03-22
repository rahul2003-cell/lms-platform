import { useState, useEffect, useCallback } from 'react'
import { tenantAPI } from '../../services/api'
import { Modal, Pagination, StatCard, StatusBadge, Loading, EmptyState } from '../../components/common'
import { Building2, Plus, Pencil, Trash2, ToggleLeft, BarChart2, Users, BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = { name:'', subdomain:'', primaryColor:'#4F46E5', secondaryColor:'#7C3AED', orgEmail:'', orgPhone:'', address:'', maxUsers:100, maxCourses:50, plan:'BASIC' }

export default function TenantsPage() {
  const [tenants, setTenants] = useState([])
  const [meta, setMeta] = useState({ totalElements:0, totalPages:0 })
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [analytics, setAnalytics] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try { const { data } = await tenantAPI.getAll({ search, page, size:10 }); setTenants(data.content); setMeta(data) }
    finally { setLoading(false) }
  }, [search, page])

  useEffect(() => { load() }, [load])

  function openCreate() { setForm(EMPTY); setSelected(null); setModal('form') }
  function openEdit(t) { setForm({...t}); setSelected(t); setModal('form') }
  async function openAnalytics(t) {
    setSelected(t); setAnalytics(null); setModal('analytics')
    const { data } = await tenantAPI.analytics(t.id); setAnalytics(data)
  }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true)
    try {
      selected ? await tenantAPI.update(selected.id, form) : await tenantAPI.create(form)
      toast.success(selected ? 'Tenant updated' : 'Tenant created')
      setModal(null); load()
    } catch(err) { toast.error(err.response?.data?.message || 'Error saving') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this tenant? All data will be permanently removed.')) return
    try { await tenantAPI.delete(id); toast.success('Deleted'); load() }
    catch { toast.error('Could not delete') }
  }

  async function handleToggle(t) {
    try { await tenantAPI.toggle(t.id); toast.success(`Tenant ${t.isActive?'deactivated':'activated'}`); load() }
    catch { toast.error('Failed') }
  }

  const planBadge = { BASIC:'badge-gray', PRO:'badge-info', ENTERPRISE:'badge-purple' }

  return (
    <div>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:28 }}>
        <div><h1>Tenant Management</h1><p>Manage all organizations on the platform</p></div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/>New Tenant</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns:'repeat(3,1fr)', marginBottom:24 }}>
        <StatCard icon={Building2} label="Total Tenants"  value={meta.totalElements} color="#4F46E5" bg="#EDE9FE"/>
        <StatCard icon={Users}     label="Active"         value={tenants.filter(t=>t.isActive).length} color="#10B981" bg="#D1FAE5"/>
        <StatCard icon={BookOpen}  label="On This Page"   value={tenants.length} color="#F59E0B" bg="#FEF3C7"/>
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom:0 }}>
          <div className="search-box" style={{ maxWidth:400 }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg><input placeholder="Search name or subdomain…" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/></div>
        </div>
        <div className="table-wrapper">
          {loading ? <Loading/> : tenants.length===0 ? (
            <EmptyState icon={Building2} title="No tenants" desc="Create your first tenant" action={<button className="btn btn-primary" onClick={openCreate}><Plus size={16}/>New Tenant</button>}/>
          ) : (
            <table>
              <thead><tr><th>Organization</th><th>Subdomain</th><th>Plan</th><th>Users/Courses</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {tenants.map(t => (
                  <tr key={t.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:36, height:36, borderRadius:8, background:t.primaryColor||'#4F46E5', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:'.75rem', flexShrink:0 }}>{t.name[0].toUpperCase()}</div>
                        <div><div style={{ fontWeight:600 }}>{t.name}</div><div style={{ fontSize:'.75rem', color:'var(--gray-400)' }}>{t.orgEmail}</div></div>
                      </div>
                    </td>
                    <td><code style={{ background:'var(--gray-100)', padding:'2px 8px', borderRadius:4, fontSize:'.8rem' }}>{t.subdomain}</code></td>
                    <td><span className={`badge ${planBadge[t.plan]||'badge-gray'}`}>{t.plan}</span></td>
                    <td><span style={{ fontSize:'.85rem', color:'var(--gray-600)' }}>{t.totalUsers??0}/{t.maxUsers} users · {t.totalCourses??0}/{t.maxCourses} courses</span></td>
                    <td><StatusBadge status={t.isActive?'ACTIVE':'ARCHIVED'}/></td>
                    <td>
                      <div style={{ display:'flex', gap:4 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>openAnalytics(t)}><BarChart2 size={15}/></button>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>openEdit(t)}><Pencil size={15}/></button>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>handleToggle(t)}><ToggleLeft size={15}/></button>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>handleDelete(t.id)} style={{ color:'var(--danger)' }}><Trash2 size={15}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage}/>
      </div>

      {/* Form Modal */}
      <Modal open={modal==='form'} onClose={()=>setModal(null)} title={selected?'Edit Tenant':'Create Tenant'} size="modal-lg">
        <form onSubmit={handleSave}>
          <div className="modal-body" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 20px' }}>
            {[['name','Name *','text',true],['subdomain','Subdomain *','text',true],['orgEmail','Email','email'],['orgPhone','Phone','text'],['maxUsers','Max Users','number'],['maxCourses','Max Courses','number']].map(([k,lbl,type,req])=>(
              <div className="form-group" key={k}>
                <label className="form-label">{lbl}</label>
                <input className="form-control" type={type||'text'} value={form[k]||''} required={!!req}
                  onChange={e=>setForm(f=>({...f,[k]:type==='number'?parseInt(e.target.value):e.target.value}))}/>
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Plan</label>
              <select className="form-control" value={form.plan} onChange={e=>setForm(f=>({...f,plan:e.target.value}))}>
                <option value="BASIC">Basic</option><option value="PRO">Pro</option><option value="ENTERPRISE">Enterprise</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Primary Color</label>
              <div style={{ display:'flex', gap:8 }}>
                <input type="color" value={form.primaryColor||'#4F46E5'} onChange={e=>setForm(f=>({...f,primaryColor:e.target.value}))} style={{ width:44, height:38, padding:2, border:'1.5px solid var(--gray-200)', borderRadius:6, cursor:'pointer' }}/>
                <input className="form-control" value={form.primaryColor||''} onChange={e=>setForm(f=>({...f,primaryColor:e.target.value}))}/>
              </div>
            </div>
            <div className="form-group" style={{ gridColumn:'1/-1' }}>
              <label className="form-label">Address</label>
              <textarea className="form-control" rows={2} value={form.address||''} onChange={e=>setForm(f=>({...f,address:e.target.value}))}/>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={()=>setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':selected?'Update':'Create'}</button>
          </div>
        </form>
      </Modal>

      {/* Analytics Modal */}
      <Modal open={modal==='analytics'} onClose={()=>setModal(null)} title={`Analytics — ${selected?.name}`}>
        <div className="modal-body">
          {!analytics ? <Loading/> : (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              {[['Total Users',analytics.totalUsers,'#4F46E5','#EDE9FE'],['Students',analytics.totalStudents,'#10B981','#D1FAE5'],['Instructors',analytics.totalInstructors,'#F59E0B','#FEF3C7'],['Total Courses',analytics.totalCourses,'#3B82F6','#DBEAFE'],['Published',analytics.publishedCourses,'#10B981','#D1FAE5'],['Enrollments',analytics.totalEnrollments,'#8B5CF6','#EDE9FE'],['Active Enrollments',analytics.activeEnrollments,'#06B6D4','#CFFAFE'],['Completed',analytics.completedEnrollments,'#10B981','#D1FAE5']].map(([lbl,val,col,bg])=>(
                <div key={lbl} style={{ background:bg, borderRadius:10, padding:'14px 18px' }}>
                  <div style={{ fontSize:'1.6rem', fontWeight:800, color:col }}>{val??0}</div>
                  <div style={{ fontSize:'.8rem', color:col, fontWeight:500, marginTop:2 }}>{lbl}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer"><button className="btn btn-secondary" onClick={()=>setModal(null)}>Close</button></div>
      </Modal>
    </div>
  )
}
