import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const DEMO = [
  { label: 'Super Admin', email: 'superadmin@lms.com', tid: '' },
  { label: 'Admin',       email: 'admin@acme.com',      tid: '1' },
  { label: 'Instructor',  email: 'inst@acme.com',        tid: '1' },
  { label: 'Student',     email: 'student@acme.com',     tid: '1' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [tenantId, setTenantId] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const tid  = tenantId.trim() ? parseInt(tenantId) : null
      const user = await login(email.trim(), password, tid)
      toast.success(`Welcome, ${user.firstName || user.email}!`)
      navigate('/')
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function fill(d) {
    setEmail(d.email)
    setPassword('password123')
    setTenantId(d.tid)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg,#0F172A 0%,#1e1b4b 100%)', padding: 24
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 44, height: 44, background: '#4F46E5', borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.4rem' }}>🎓</div>
            <span style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 800 }}>LearnHub</span>
          </div>
          <p style={{ color: 'rgba(255,255,255,.5)', fontSize: '.875rem', marginTop: 6 }}>
            Multi-Tenant Learning Management System
          </p>
        </div>

        {/* Card */}
        <div style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,.4)' }}>

          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg,#4F46E5,#7C3AED)', padding: '28px 32px' }}>
            <h2 style={{ color: '#fff', fontSize: '1.4rem', marginBottom: 4 }}>Welcome back</h2>
            <p style={{ color: 'rgba(255,255,255,.7)', fontSize: '.875rem' }}>Sign in to your account to continue</p>
          </div>

          {/* Body */}
          <div style={{ padding: '28px 32px' }}>

            {error && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B',
                borderRadius: 8, padding: '12px 14px', marginBottom: 16, fontSize: '.875rem' }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Email */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '.875rem', fontWeight: 600,
                  color: '#374151', marginBottom: 6 }}>Email Address</label>
                <input
                  type="email" required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #E5E7EB',
                    borderRadius: 8, fontSize: '.9rem', outline: 'none', boxSizing: 'border-box',
                    fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor='#4F46E5'}
                  onBlur={e => e.target.style.borderColor='#E5E7EB'}
                />
              </div>

              {/* Password */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '.875rem', fontWeight: 600,
                  color: '#374151', marginBottom: 6 }}>Password</label>
                <input
                  type="password" required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #E5E7EB',
                    borderRadius: 8, fontSize: '.9rem', outline: 'none', boxSizing: 'border-box',
                    fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor='#4F46E5'}
                  onBlur={e => e.target.style.borderColor='#E5E7EB'}
                />
              </div>

              {/* Tenant ID */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: '.875rem', fontWeight: 600,
                  color: '#374151', marginBottom: 6 }}>
                  Tenant ID
                  <span style={{ color: '#9CA3AF', fontWeight: 400, marginLeft: 6 }}>
                    (leave blank for Super Admin)
                  </span>
                </label>
                <input
                  type="number"
                  value={tenantId}
                  onChange={e => setTenantId(e.target.value)}
                  placeholder="e.g. 1"
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #E5E7EB',
                    borderRadius: 8, fontSize: '.9rem', outline: 'none', boxSizing: 'border-box',
                    fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor='#4F46E5'}
                  onBlur={e => e.target.style.borderColor='#E5E7EB'}
                />
              </div>

              <button
                type="submit" disabled={loading}
                style={{ width: '100%', padding: '12px', background: loading ? '#9CA3AF' : '#4F46E5',
                  color: '#fff', border: 'none', borderRadius: 8, fontSize: '1rem', fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                  transition: 'background .2s' }}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            {/* Demo accounts */}
            <div style={{ marginTop: 24, padding: 16, background: '#F9FAFB',
              borderRadius: 10, border: '1px solid #E5E7EB' }}>
              <p style={{ fontSize: '.75rem', fontWeight: 700, color: '#6B7280',
                textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 10 }}>
                Quick Login (Demo Accounts)
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {DEMO.map(d => (
                  <button key={d.label} type="button" onClick={() => fill(d)}
                    style={{ padding: '8px 10px', background: '#fff', border: '1.5px solid #E5E7EB',
                      borderRadius: 7, fontSize: '.8rem', fontWeight: 600, cursor: 'pointer',
                      color: '#374151', fontFamily: 'inherit', transition: 'all .15s',
                      textAlign: 'center' }}
                    onMouseEnter={e => { e.target.style.borderColor='#4F46E5'; e.target.style.color='#4F46E5' }}
                    onMouseLeave={e => { e.target.style.borderColor='#E5E7EB'; e.target.style.color='#374151' }}>
                    {d.label}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '.75rem', color: '#9CA3AF', marginTop: 10, textAlign: 'center' }}>
                All passwords: <strong>password123</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
