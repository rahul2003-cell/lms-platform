import { X } from 'lucide-react'

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = '' }) {
  if (!open) return null
  return (
    <div onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:200,
        display:'flex', alignItems:'center', justifyContent:'center', padding:20,
        backdropFilter:'blur(4px)' }}>
      <div style={{ background:'#fff', borderRadius:20, width:'100%',
        maxWidth: size==='modal-lg' ? 760 : 560,
        boxShadow:'0 20px 60px rgba(0,0,0,.25)', animation:'modalIn .2s ease' }}>
        <style>{`@keyframes modalIn{from{opacity:0;transform:scale(.95) translateY(-10px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid #F1F5F9',
          display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <h2 style={{ fontSize:'1.15rem', fontWeight:700, color:'#0F172A' }}>{title}</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer',
            color:'#94A3B8', padding:4, display:'flex', borderRadius:6 }}>
            <X size={20}/>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────
export function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i)
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'16px 0' }}>
      <button disabled={page===0} onClick={() => onChange(page-1)}
        style={{ width:34, height:34, borderRadius:7, border:'1.5px solid #E2E8F0', background:'#fff',
          cursor:page===0?'not-allowed':'pointer', opacity:page===0?.4:1, fontSize:'.9rem' }}>‹</button>
      {pages.map(p => (
        <button key={p} onClick={() => onChange(p)}
          style={{ width:34, height:34, borderRadius:7, border:'1.5px solid #E2E8F0',
            background: p===page ? '#4F46E5' : '#fff',
            color: p===page ? '#fff' : '#374151',
            cursor:'pointer', fontSize:'.875rem', fontWeight: p===page ? 700 : 400 }}>
          {p+1}
        </button>
      ))}
      <button disabled={page===totalPages-1} onClick={() => onChange(page+1)}
        style={{ width:34, height:34, borderRadius:7, border:'1.5px solid #E2E8F0', background:'#fff',
          cursor:page===totalPages-1?'not-allowed':'pointer', opacity:page===totalPages-1?.4:1, fontSize:'.9rem' }}>›</button>
    </div>
  )
}

// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, color='#4F46E5', bg='#EDE9FE' }) {
  return (
    <div style={{ background:'#fff', borderRadius:14, border:'1px solid #E2E8F0',
      padding:'20px', display:'flex', alignItems:'flex-start', gap:14,
      transition:'box-shadow .2s,transform .2s' }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,.08)'; e.currentTarget.style.transform='translateY(-2px)' }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow='none'; e.currentTarget.style.transform='none' }}>
      <div style={{ width:46, height:46, borderRadius:12, background:bg,
        display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
        <Icon size={22} color={color}/>
      </div>
      <div>
        <div style={{ fontSize:'1.8rem', fontWeight:900, color:'#0F172A', lineHeight:1 }}>
          {value ?? '—'}
        </div>
        <div style={{ fontSize:'.8rem', color:'#64748B', fontWeight:500, marginTop:4 }}>{label}</div>
      </div>
    </div>
  )
}

// ── EmptyState ────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, desc, action }) {
  return (
    <div style={{ textAlign:'center', padding:'60px 24px' }}>
      {Icon && <Icon size={52} color="#CBD5E1" style={{ marginBottom:16 }}/>}
      <h3 style={{ color:'#374151', marginBottom:8, fontSize:'1.1rem' }}>{title}</h3>
      <p style={{ color:'#94A3B8', fontSize:'.875rem', marginBottom:action?20:0 }}>{desc}</p>
      {action}
    </div>
  )
}

// ── Loading ───────────────────────────────────────────────────
export function Loading() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:200 }}>
      <div style={{ width:36, height:36, border:'3px solid #E2E8F0', borderTopColor:'#4F46E5',
        borderRadius:'50%', animation:'spin .7s linear infinite' }}/>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

// ── StatusBadge ───────────────────────────────────────────────
export function StatusBadge({ status }) {
  const styles = {
    PUBLISHED:  { bg:'#D1FAE5', color:'#065F46' },
    ACTIVE:     { bg:'#D1FAE5', color:'#065F46' },
    COMPLETED:  { bg:'#D1FAE5', color:'#065F46' },
    GRADED:     { bg:'#D1FAE5', color:'#065F46' },
    DRAFT:      { bg:'#F1F5F9', color:'#64748B' },
    SUBMITTED:  { bg:'#DBEAFE', color:'#1E40AF' },
    ARCHIVED:   { bg:'#FEF3C7', color:'#92400E' },
    DROPPED:    { bg:'#FEF3C7', color:'#92400E' },
    RETURNED:   { bg:'#FEF3C7', color:'#92400E' },
    INACTIVE:   { bg:'#FEE2E2', color:'#991B1B' },
  }
  const s = styles[status] || { bg:'#F1F5F9', color:'#64748B' }
  return (
    <span style={{ display:'inline-flex', alignItems:'center', padding:'3px 10px',
      borderRadius:999, fontSize:'.72rem', fontWeight:700, background:s.bg, color:s.color }}>
      {status}
    </span>
  )
}
