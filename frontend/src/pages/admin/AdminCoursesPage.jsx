import { useState, useEffect, useCallback } from 'react'
import { courseAPI } from '../../services/api'
import { Pagination, Loading, StatusBadge, EmptyState } from '../../components/common'
import { BookOpen, Plus, Trash2, Search, Clock, Users, Star } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED']
const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([])
  const [meta, setMeta]       = useState({ totalPages: 0, totalElements: 0 })
  const [page, setPage]       = useState(0)
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('')
  const [difficulty, setDiff] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await courseAPI.getAll({
        search: search || undefined,
        status: status || undefined,
        difficulty: difficulty || undefined,
        page,
        size: 10
      })
      setCourses(data.content)
      setMeta({ totalPages: data.totalPages, totalElements: data.totalElements })
    } catch { toast.error('Failed to load courses') }
    finally { setLoading(false) }
  }, [search, status, difficulty, page])

  useEffect(() => { load() }, [load])

  const remove = async c => {
    if (!confirm(`Delete course "${c.title}"?`)) return
    try { await courseAPI.delete(c.id); toast.success('Deleted'); load() }
    catch { toast.error('Delete failed') }
  }

  const DIFF_BADGE = { BEGINNER: 'badge-success', INTERMEDIATE: 'badge-warning', ADVANCED: 'badge-danger' }

  return (
    <div>
      <div className="page-header">
        <h1>Courses</h1>
        <p>All courses in your organization &middot; {meta.totalElements} total</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-body" style={{ padding: '16px 20px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
            <Search size={16} color="var(--gray-400)" />
            <input
              placeholder="Search courses..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0) }}
            />
          </div>
          <select
            className="form-control"
            style={{ width: 150 }}
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(0) }}
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select
            className="form-control"
            style={{ width: 160 }}
            value={difficulty}
            onChange={e => { setDiff(e.target.value); setPage(0) }}
          >
            <option value="">All Levels</option>
            {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? <Loading /> : courses.length === 0 ? (
          <EmptyState icon={BookOpen} title="No courses found" desc="No courses match your filters." />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Instructor</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th>Enrolled</th>
                  <th>Rating</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 44, height: 30, borderRadius: 6, flexShrink: 0, overflow: 'hidden',
                          background: 'linear-gradient(135deg,var(--primary),var(--secondary))'
                        }}>
                          {c.thumbnailUrl && (
                            <img src={c.thumbnailUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--gray-900)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.title}
                          </div>
                          <div style={{ fontSize: '.75rem', color: 'var(--gray-400)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                            <Clock size={11} />{c.durationHours}h &middot; {c.language}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '.875rem' }}>{c.instructor?.fullName || '—'}</td>
                    <td>
                      <span className={`badge ${DIFF_BADGE[c.difficulty] || 'badge-gray'}`}>
                        {c.difficulty}
                      </span>
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '.875rem' }}>
                        <Users size={14} color="var(--gray-400)" /> {c.totalEnrolled}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '.875rem' }}>
                        <Star size={14} color="#F59E0B" fill="#F59E0B" />
                        {c.ratingAvg > 0 ? c.ratingAvg.toFixed(1) : '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: '.8125rem', color: 'var(--gray-400)' }}>
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm btn-icon"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => remove(c)}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} totalPages={meta.totalPages} onChange={setPage} />
      </div>
    </div>
  )
}
