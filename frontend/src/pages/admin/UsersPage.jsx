import { useState, useEffect, useCallback } from 'react'
import { userAPI } from '../../services/api'
import { Modal, Pagination, StatusBadge, Loading, EmptyState } from '../../components/common'
import { Users, Plus, Pencil, Trash2, ToggleLeft, Search } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = { firstName:'', lastName:'', email:'', password:'', role:'STUDENT', phone:'', bio:'' }

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState({ totalElements:0, totalPages:0 })
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await userAPI.getAll({ search, role:roleFilter||undefined, page, size:10 })
      setUsers(data.content); setMeta(data)
    } finally { setLoading(false) }
  }, [search, roleFilter, page])

  useEffect(() => { load() }, [load])

  function openCreate() { setForm(EMPTY); setSelected(null); setModal(true) }
  function openEdit(u) { setForm({...u, password:''}); setSelected(u); setModal(true) }

  async function handleSave(e) {
    e.preventDefault(); setSaving(true)
    try {
      selected ? await userAPI.update(selected.id, form) : await userAPI.create(form)
      toast.success(selected ? 'User updated' : 'User created')
      setModal(false); load()
    } catch(err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this user?')) return
    try { await userAPI.delete(id); toast.success('Deleted'); load() }
    catch { toast.error('Could not delete') }
  }

  async function handleToggle(u) {
    try { await userAPI.toggle(u.id); toast.success(`User ${u.isActive?'deactivated':'activated'}`); load() }
    catch { toast.error('Failed') }
  }

  const roleColor = { ADMIN:'badge-info', INSTRUCTOR:'badge-success', STUDENT:'badge-gray', SUPER_ADMIN:'badge-purple' }

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div><h1>Users</h1><p>Manage users in your organization</p></div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/>Add User</button>
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom:0 }}>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', padding:'16px 0' }}>
            <div className="search-box" style={{ flex:1, minWidth:220 }}>
              <Search size={16} color="var(--gray-400)" />
              <input placeholder="Search users…" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/>
            </div>
            <select className="form-control" style={{ width:150 }} value={roleFilter} onChange={e=>{setRoleFilter(e.target.value);setPage(0)}}>
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="INSTRUCTOR">Instructor</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>
        </div>
        <div className="table-wrapper">
          {loading ? <Loading/> : users.length===0 ? (
            <EmptyState icon={Users} title="No users found" desc="Try adjusting your filters"/>
          ) : (
            <table>
              <thead><tr><th>User</th><th>Role</th><th>Email</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div className="avatar" style={{ width:34, height:34, fontSize:'.8rem' }}>{u.firstName?.[0]}{u.lastName?.[0]}</div>
                        <div style={{ fontWeight:600 }}>{u.firstName} {u.lastName}</div>
                      </div>
                    </td>
                    <td><span className={`badge ${roleColor[u.role]||'badge-gray'}`}>{u.role}</span></td>
                    <td style={{ color:'var(--gray-500)', fontSize:'.875rem' }}>{u.email}</td>
                    <td><StatusBadge status={u.isActive?'ACTIVE':'ARCHIVED'}/></td>
                    <td style={{ color:'var(--gray-400)', fontSize:'.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display:'flex', gap:4 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>openEdit(u)}><Pencil size={15}/></button>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>handleToggle(u)}><ToggleLeft size={15}/></button>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>handleDelete(u.id)} style={{ color:'var(--danger)' }}><Trash2 size={15}/></button>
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

      <Modal open={modal} onClose={()=>setModal(false)} title={selected?'Edit User':'Add User'}>
        <form onSubmit={handleSave}>
          <div className="modal-body" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 16px' }}>
            {[['firstName','First Name',true],['lastName','Last Name',true]].map(([k,lbl,req])=>(
              <div className="form-group" key={k}>
                <label className="form-label">{lbl}</label>
                <input className="form-control" value={form[k]||''} required={req} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}/>
              </div>
            ))}
            <div className="form-group" style={{ gridColumn:'1/-1' }}>
              <label className="form-label">Email *</label>
              <input className="form-control" type="email" value={form.email||''} required onChange={e=>setForm(f=>({...f,email:e.target.value}))}/>
            </div>
            <div className="form-group" style={{ gridColumn:'1/-1' }}>
              <label className="form-label">Password {selected && <span style={{ fontWeight:400, color:'var(--gray-400)' }}>(leave blank to keep)</span>}</label>
              <input className="form-control" type="password" value={form.password||''} required={!selected} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-control" value={form.role||'STUDENT'} onChange={e=>setForm(f=>({...f,role:e.target.value}))}>
                <option value="STUDENT">Student</option>
                <option value="INSTRUCTOR">Instructor</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" value={form.phone||''} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={()=>setModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':selected?'Update':'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
