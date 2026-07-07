import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../../components/Icons'
import { useAuth } from '../../auth/AuthContext'
import { dashboardFor } from '../../auth/guards'

const ROLES = [
  { key: 'patient', label: 'Patient', icon: 'User' },
  { key: 'doctor', label: 'Doctor', icon: 'Stethoscope' },
  { key: 'admin', label: 'Admin', icon: 'Shield' },
]

const DEMO = {
  patient: 'patient@medicore.demo',
  doctor: 'doctor@medicore.demo',
  admin: 'admin@medicore.demo',
}

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [role, setRole] = useState('patient')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const fillDemo = () => { setEmail(DEMO[role]); setPassword('demo1234') }

  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await login(email, password, role)
    setBusy(false)
    if (res.ok) nav(dashboardFor(res.role))
    else setError(res.error)
  }

  return (
    <div className="auth">
      <aside className="auth__aside">
        <Link to="/" style={{ position: 'relative', zIndex: 1 }}>
          <span className="mc-logo__text" style={{ color: '#fff' }}>Medi<span style={{ color: 'var(--coral-500)' }}>Core</span></span>
        </Link>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p className="quote">"Care that feels human, run like clockwork."</p>
          <div className="auth__points">
            <span><Icon.CheckCircle /> Book specialists in under a minute</span>
            <span><Icon.CheckCircle /> Every visit and bill in one place</span>
            <span><Icon.CheckCircle /> Insurance tracked start to finish</span>
          </div>
        </div>
        <div style={{ position: 'relative', zIndex: 1, opacity: .7, fontSize: 'var(--step--1)' }}>© 2026 MediCore Hospital Network</div>
      </aside>

      <main className="auth__main">
        <div className="auth__form">
          <h1>Welcome back</h1>
          <p className="muted mt-2">Choose your role and sign in to your dashboard.</p>

          <div className="role-picker">
            {ROLES.map((r) => {
              const C = Icon[r.icon]
              return (
                <button key={r.key} type="button" className={`role-btn ${role === r.key ? 'is-active' : ''}`} onClick={() => setRole(r.key)}>
                  <C /> {r.label}
                </button>
              )
            })}
          </div>

          {error && <div className="auth__error">{error}</div>}

          <form onSubmit={submit} className="stack">
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>{busy ? 'Signing in…' : <>Sign in as {role} <Icon.Arrow /></>}</button>
          </form>

          <div className="demo-hint">
            <div className="flex justify-between items-center">
              <span><b>Demo access</b> — try any role instantly</span>
              <button className="btn btn-ghost btn-sm" onClick={fillDemo} type="button">Fill demo</button>
            </div>
            <div style={{ marginTop: 6, fontSize: 'var(--step--1)' }}>{DEMO[role]} · demo1234</div>
          </div>

          <p className="muted mt-6 center">New here? <Link to="/register" style={{ color: 'var(--teal-700)', fontWeight: 600 }}>Create a patient account</Link></p>
        </div>
      </main>
    </div>
  )
}
