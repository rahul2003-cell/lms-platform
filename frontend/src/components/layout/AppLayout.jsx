import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, BookOpen, GraduationCap,
  Building2, ClipboardList, LogOut, Library, TrendingUp
} from 'lucide-react'

const NAV_MAP = {
  SUPER_ADMIN: [
    { label: 'Tenants',    icon: Building2,       to: '/super-admin/tenants' },
  ],
  ADMIN: [
    { label: 'Dashboard',  icon: LayoutDashboard, to: '/admin/dashboard' },
    { label: 'Users',      icon: Users,           to: '/admin/users' },
    { label: 'Courses',    icon: BookOpen,         to: '/admin/courses' },
  ],
  INSTRUCTOR: [
    { label: 'Dashboard',  icon: LayoutDashboard, to: '/instructor/dashboard' },
    { label: 'My Courses', icon: BookOpen,         to: '/instructor/courses' },
    { label: 'Grading',    icon: ClipboardList,   to: '/instructor/grading' },
  ],
  STUDENT: [
    { label: 'Catalog',      icon: Library,        to: '/catalog' },
    { label: 'My Learning',  icon: GraduationCap,  to: '/my-learning' },
    { label: 'Assignments',  icon: ClipboardList,  to: '/assignments' },
  ],
}

const ROLE_LABEL = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Administrator',
  INSTRUCTOR: 'Instructor',
  STUDENT: 'Student',
}

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const navItems = NAV_MAP[user?.role] || []
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || '?'

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* Sidebar */}
      <aside style={{
        position: 'fixed', top: 0, left: 0, width: 240, height: '100vh',
        background: '#0F172A', display: 'flex', flexDirection: 'column',
        zIndex: 100, overflowY: 'auto'
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,.08)',
          display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, background: '#4F46E5', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
            flexShrink: 0 }}>🎓</div>
          <div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: '.95rem' }}>LearnHub</div>
            <div style={{ color: '#64748B', fontSize: '.68rem' }}>LMS Platform</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px' }}>
          <div style={{ fontSize: '.65rem', fontWeight: 700, color: '#475569',
            textTransform: 'uppercase', letterSpacing: '.08em', padding: '12px 8px 6px' }}>
            Navigation
          </div>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                borderRadius: 7, color: isActive ? '#fff' : '#94A3B8',
                background: isActive ? '#4F46E5' : 'transparent',
                textDecoration: 'none', fontSize: '.875rem', fontWeight: 500,
                marginBottom: 2, transition: 'all .15s',
                boxShadow: isActive ? '0 4px 12px rgba(79,70,229,.4)' : 'none'
              })}>
              <item.icon size={17} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div style={{ padding: 12, borderTop: '1px solid rgba(255,255,255,.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: 10,
            borderRadius: 8, marginBottom: 4 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#4F46E5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: '.75rem', fontWeight: 700, flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ color: '#fff', fontSize: '.825rem', fontWeight: 600,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.firstName} {user?.lastName}
              </div>
              <div style={{ color: '#64748B', fontSize: '.7rem' }}>{ROLE_LABEL[user?.role]}</div>
            </div>
          </div>
          <button onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 9, width: '100%',
              padding: '9px 12px', borderRadius: 7, background: 'transparent', border: 'none',
              color: '#F87171', cursor: 'pointer', fontSize: '.875rem', fontWeight: 500,
              fontFamily: 'inherit' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* Topbar */}
        <header style={{
          height: 60, background: '#fff', borderBottom: '1px solid #E2E8F0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 28px', position: 'sticky', top: 0, zIndex: 50,
          boxShadow: '0 1px 3px rgba(0,0,0,.06)'
        }}>
          <div style={{ fontSize: '.9rem', color: '#64748B' }}>
            Welcome back, <strong style={{ color: '#0F172A' }}>{user?.firstName}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              padding: '4px 12px', borderRadius: 999, fontSize: '.72rem', fontWeight: 700,
              background: user?.role === 'SUPER_ADMIN' ? '#FEF3C7' :
                          user?.role === 'ADMIN'       ? '#DBEAFE' :
                          user?.role === 'INSTRUCTOR'  ? '#D1FAE5' : '#EDE9FE',
              color:      user?.role === 'SUPER_ADMIN' ? '#92400E' :
                          user?.role === 'ADMIN'       ? '#1E40AF' :
                          user?.role === 'INSTRUCTOR'  ? '#065F46' : '#5B21B6',
            }}>
              {ROLE_LABEL[user?.role]}
            </span>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#4F46E5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: '.75rem', fontWeight: 700 }}>
              {initials}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '28px 32px', background: '#F8FAFC' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
