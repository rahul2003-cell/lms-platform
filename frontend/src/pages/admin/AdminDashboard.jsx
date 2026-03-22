import { useState, useEffect } from 'react'
import { analyticsAPI } from '../../services/api'
import { StatCard, Loading } from '../../components/common'
import { Users, BookOpen, GraduationCap, TrendingUp, Award, UserCheck, Clock } from 'lucide-react'

export default function AdminDashboard() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then(r => setStats(r.data))
      .catch(e => console.error('Dashboard error:', e))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', marginBottom: 4 }}>
          Admin Dashboard
        </h1>
        <p style={{ color: '#64748B' }}>Overview of your organization's learning activity</p>
      </div>

      {stats ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 28 }}>
            <StatCard icon={Users}         label="Total Users"        value={stats.totalUsers}           color="#4F46E5" bg="#EDE9FE" />
            <StatCard icon={GraduationCap} label="Students"           value={stats.totalStudents}        color="#10B981" bg="#D1FAE5" />
            <StatCard icon={UserCheck}     label="Instructors"        value={stats.totalInstructors}     color="#F59E0B" bg="#FEF3C7" />
            <StatCard icon={BookOpen}      label="Total Courses"      value={stats.totalCourses}         color="#3B82F6" bg="#DBEAFE" />
            <StatCard icon={TrendingUp}    label="Published"          value={stats.publishedCourses}     color="#8B5CF6" bg="#EDE9FE" />
            <StatCard icon={Award}         label="Enrollments"        value={stats.totalEnrollments}     color="#06B6D4" bg="#CFFAFE" />
            <StatCard icon={GraduationCap} label="Completed"          value={stats.completedEnrollments} color="#10B981" bg="#D1FAE5" />
            <StatCard icon={Clock}         label="Pending Grading"    value={stats.pendingSubmissions}   color="#EF4444" bg="#FEE2E2" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Enrollment breakdown */}
            <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, color: '#0F172A' }}>
                Enrollment Status
              </h3>
              {[
                { label: 'Active',    value: stats.activeEnrollments,    color: '#4F46E5', total: stats.totalEnrollments },
                { label: 'Completed', value: stats.completedEnrollments, color: '#10B981', total: stats.totalEnrollments },
              ].map(item => {
                const pct = stats.totalEnrollments > 0
                  ? Math.round((item.value / stats.totalEnrollments) * 100) : 0
                return (
                  <div key={item.label} style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: '.875rem', color: '#374151' }}>{item.label}</span>
                      <span style={{ fontSize: '.875rem', fontWeight: 700, color: item.color }}>
                        {item.value} ({pct}%)
                      </span>
                    </div>
                    <div style={{ height: 8, background: '#F1F5F9', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: item.color,
                        borderRadius: 999, transition: 'width .6s ease' }} />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Course breakdown */}
            <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0', padding: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, color: '#0F172A' }}>
                Course Overview
              </h3>
              {[
                { label: 'Published', value: stats.publishedCourses, color: '#10B981', bg: '#D1FAE5' },
                { label: 'Draft',     value: stats.draftCourses,     color: '#64748B', bg: '#F1F5F9' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #F1F5F9' }}>
                  <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: '.78rem',
                    fontWeight: 600, background: item.bg, color: item.color }}>
                    {item.label}
                  </span>
                  <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0F172A' }}>
                    {item.value}
                  </span>
                </div>
              ))}
              {stats.totalEnrollments > 0 && (
                <div style={{ marginTop: 16, textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#4F46E5' }}>
                    {Math.round((stats.completedEnrollments / stats.totalEnrollments) * 100)}%
                  </div>
                  <div style={{ fontSize: '.8rem', color: '#64748B' }}>completion rate</div>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: 60, color: '#94A3B8' }}>
          No data available yet.
        </div>
      )}
    </div>
  )
}
