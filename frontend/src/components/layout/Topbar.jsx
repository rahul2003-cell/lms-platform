import { useState } from 'react'
import { Search, Bell, Settings } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Topbar() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')

  const ROLE_COLORS = {
    SUPER_ADMIN: { bg: '#FEF3C7', color: '#92400E' },
    ADMIN:       { bg: '#DBEAFE', color: '#1E40AF' },
    INSTRUCTOR:  { bg: '#D1FAE5', color: '#065F46' },
    STUDENT:     { bg: '#EDE9FE', color: '#5B21B6' },
  }
  const roleStyle = ROLE_COLORS[user?.role] || {}

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="search-box">
          <Search size={16} color="var(--gray-400)" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
          />
        </div>
      </div>
      <div className="topbar-right">
        <button className="btn btn-ghost btn-icon">
          <Bell size={20} color="var(--gray-500)" />
        </button>
        <div style={{
          padding: '4px 12px', borderRadius: 999, fontSize: '.75rem', fontWeight: 700,
          background: roleStyle.bg, color: roleStyle.color,
        }}>
          {user?.role?.replace('_', ' ')}
        </div>
        <div className="avatar" style={{ width: 36, height: 36, fontSize: '.8rem' }}>
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
      </div>
    </header>
  )
}
