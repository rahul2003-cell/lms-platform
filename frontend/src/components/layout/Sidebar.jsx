import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, BookOpen, GraduationCap,
  Building2, LogOut, ClipboardList, Search, Star
} from 'lucide-react'

const NAV = {
  SUPER_ADMIN: [
    { label: 'Platform', items: [
      { to: '/super-admin/tenants', icon: Building2, label: 'Tenants' },
    ]}
  ],
  ADMIN: [
    { label: 'Overview', items: [
      { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ]},
    { label: 'Management', items: [
      { to: '/admin/users',   icon: Users,     label: 'Users'   },
      { to: '/admin/courses', icon: BookOpen,  label: 'Courses' },
    ]},
  ],
  INSTRUCTOR: [
    { label: 'Overview', items: [
      { to: '/instructor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ]},
    { label: 'Teaching', items: [
      { to: '/instructor/courses', icon: BookOpen,      label: 'My Courses' },
      { to: '/instructor/grading', icon: ClipboardList, label: 'Grading'    },
    ]},
  ],
  STUDENT: [
    { label: 'Learn', items: [
      { to: '/catalog',     icon: Search,        label: 'Course Catalog' },
      { to: '/my-learning', icon: GraduationCap, label: 'My Learning'   },
      { to: '/assignments', icon: ClipboardList, label: 'Assignments'   },
    ]},
  ],
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const sections = NAV[user?.role] || []

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '?'

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-inner">
          <div className="sidebar-logo-icon">
            <Star size={18} color="#fff" />
          </div>
          <div>
            <h2>LearnHub</h2>
            <p style={{ color: 'var(--gray-400)', fontSize: '.7rem' }}>LMS Platform</p>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {sections.map(section => (
          <div key={section.label}>
            <div className="nav-section-label">{section.label}</div>
            {section.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <item.icon size={18} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar">{initials}</div>
          <div className="sidebar-user-info" style={{ flex: 1, minWidth: 0 }}>
            <h4 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.firstName} {user?.lastName}
            </h4>
            <p>{user?.role?.replace('_', ' ')}</p>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-ghost btn-icon"
            title="Logout"
            style={{ color: 'var(--gray-400)' }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
