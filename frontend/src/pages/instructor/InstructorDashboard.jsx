import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyticsAPI, courseAPI } from '../../services/api'
import { StatCard, Loading } from '../../components/common'
import { BookOpen, Users, ClipboardList, TrendingUp } from 'lucide-react'

export default function InstructorDashboard() {
  const [stats,   setStats]   = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      analyticsAPI.getDashboard(),
      courseAPI.getMy({ page: 0, size: 5 })
    ]).then(([s, c]) => {
      setStats(s.data)
      setCourses(c.data.content || [])
    }).catch(console.error)
    .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginBottom: 4 }}>
          Instructor Dashboard
        </h1>
        <p style={{ color: '#64748B' }}>Track your courses and student progress</p>
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 28 }}>
          <StatCard icon={BookOpen}      label="My Courses"      value={stats.totalCourses}        color="#4F46E5" bg="#EDE9FE" />
          <StatCard icon={TrendingUp}    label="Published"       value={stats.publishedCourses}    color="#10B981" bg="#D1FAE5" />
          <StatCard icon={Users}         label="Enrollments"     value={stats.totalEnrollments}    color="#F59E0B" bg="#FEF3C7" />
          <StatCard icon={ClipboardList} label="Pending Grades"  value={stats.pendingSubmissions}  color="#EF4444" bg="#FEE2E2" />
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>Recent Courses</h3>
          <button onClick={() => navigate('/instructor/courses')}
            style={{ padding: '6px 14px', background: '#F1F5F9', border: '1px solid #E2E8F0',
              borderRadius: 7, fontSize: '.8rem', cursor: 'pointer', fontFamily: 'inherit' }}>
            View All →
          </button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              {['Course','Status','Students','Actions'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '.75rem',
                  fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 32, color: '#94A3B8' }}>
                No courses yet. <button onClick={() => navigate('/instructor/courses')}
                  style={{ color: '#4F46E5', background: 'none', border: 'none', cursor: 'pointer',
                    fontFamily: 'inherit', textDecoration: 'underline' }}>Create one →</button>
              </td></tr>
            ) : courses.map(c => (
              <tr key={c.id} style={{ borderTop: '1px solid #F1F5F9', cursor: 'pointer' }}
                onClick={() => navigate(`/instructor/courses/${c.id}/build`)}>
                <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0F172A' }}>{c.title}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600,
                    background: c.status === 'PUBLISHED' ? '#D1FAE5' : '#F1F5F9',
                    color: c.status === 'PUBLISHED' ? '#065F46' : '#64748B' }}>{c.status}</span>
                </td>
                <td style={{ padding: '12px 16px', color: '#374151' }}>{c.totalEnrolled}</td>
                <td style={{ padding: '12px 16px' }}>
                  <button onClick={e => { e.stopPropagation(); navigate(`/instructor/courses/${c.id}/build`) }}
                    style={{ padding: '5px 12px', background: '#4F46E5', color: '#fff', border: 'none',
                      borderRadius: 6, fontSize: '.78rem', cursor: 'pointer', fontFamily: 'inherit' }}>
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
