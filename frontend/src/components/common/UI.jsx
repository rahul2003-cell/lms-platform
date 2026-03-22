import { X } from 'lucide-react'

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = '' }) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size}`}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────
export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i)
  return (
    <div className="pagination">
      <button disabled={page === 0} onClick={() => onPageChange(page - 1)}>‹</button>
      {pages.map(p => (
        <button key={p} className={p === page ? 'active' : ''} onClick={() => onPageChange(p)}>
          {p + 1}
        </button>
      ))}
      <button disabled={page === totalPages - 1} onClick={() => onPageChange(page + 1)}>›</button>
    </div>
  )
}

// ── Stat Card ─────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, color = '#4F46E5', bg = '#EDE9FE' }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}>
        <Icon size={22} color={color} />
      </div>
      <div className="stat-info">
        <h3>{value ?? '–'}</h3>
        <p>{label}</p>
      </div>
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, desc, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={56} />}
      <h3>{title}</h3>
      <p>{desc}</p>
      {action && <div style={{ marginTop: 20 }}>{action}</div>}
    </div>
  )
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner() {
  return <div className="loading-center"><div className="spinner" /></div>
}

// ── Badge helper ──────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    PUBLISHED: 'badge-success', ACTIVE: 'badge-success', GRADED: 'badge-success', COMPLETED: 'badge-success',
    DRAFT:     'badge-gray',    SUBMITTED: 'badge-info',
    ARCHIVED:  'badge-warning', DROPPED: 'badge-warning', RETURNED: 'badge-warning',
  }
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>
}

// ── Search + Filter bar ───────────────────────────────────────
export function FilterBar({ search, onSearch, children, placeholder = 'Search…' }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
      <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--gray-400)' }}>
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder={placeholder}
        />
      </div>
      {children}
    </div>
  )
}
