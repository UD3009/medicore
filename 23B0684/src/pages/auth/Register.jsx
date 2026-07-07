import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../../components/Icons'
import { useAuth } from '../../auth/AuthContext'
import { useToast } from '../../components/Toast'

export default function Register() {
  const { register } = useAuth()
  const { push } = useToast()
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', dob: '', gender: '', blood: '', password: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await register(form)
    setBusy(false)
    if (res.ok) { push('Account created — welcome to MediCore!'); nav('/patient') }
    else setError(res.error)
  }

  return (
    <div className="auth">
      <aside className="auth__aside">
        <Link to="/"><span className="mc-logo__text" style={{ color: '#fff', position: 'relative', zIndex: 1 }}>Medi<span style={{ color: 'var(--coral-500)' }}>Core</span></span></Link>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2>Your care, all in one place — starting today.</h2>
          <div className="auth__points">
            <span><Icon.Calendar /> Book and manage appointments</span>
            <span><Icon.Receipt /> See every bill, itemised and clear</span>
            <span><Icon.Shield /> Track insurance claims with ease</span>
          </div>
        </div>
        <div style={{ position: 'relative', zIndex: 1, opacity: .7, fontSize: 'var(--step--1)' }}>Already registered? <Link to="/login" style={{ color: 'var(--coral-500)' }}>Sign in</Link></div>
      </aside>

      <main className="auth__main">
        <div className="auth__form" style={{ maxWidth: 460 }}>
          <h1>Create your account</h1>
          <p className="muted mt-2">Patients register here. Doctors and admins receive credentials from the hospital.</p>

          {error && <div className="auth__error mt-4">{error}</div>}
          <form onSubmit={submit} className="stack mt-6">
            <div className="field">
              <label>Full name</label>
              <input className="input" required value={form.name} onChange={set('name')} placeholder="Your full name" />
            </div>
            <div className="grid g-2" style={{ gap: 'var(--sp-4)' }}>
              <div className="field">
                <label>Email</label>
                <input className="input" type="email" required value={form.email} onChange={set('email')} placeholder="you@email.com" />
              </div>
              <div className="field">
                <label>Phone</label>
                <input className="input" required value={form.phone} onChange={set('phone')} placeholder="+91…" />
              </div>
            </div>
            <div className="grid g-3" style={{ gap: 'var(--sp-4)' }}>
              <div className="field">
                <label>Date of birth</label>
                <input className="input" type="date" required value={form.dob} onChange={set('dob')} />
              </div>
              <div className="field">
                <label>Gender</label>
                <select className="select" required value={form.gender} onChange={set('gender')}>
                  <option value="">Select</option><option>Female</option><option>Male</option><option>Other</option>
                </select>
              </div>
              <div className="field">
                <label>Blood group</label>
                <select className="select" value={form.blood} onChange={set('blood')}>
                  <option value="">Select</option>{['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b=><option key={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" required value={form.password} onChange={set('password')} placeholder="Choose a password" />
            </div>
            <button className="btn btn-accent btn-block btn-lg" type="submit" disabled={busy}>{busy ? 'Creating…' : <>Create account <Icon.Arrow /></>}</button>
          </form>

          <p className="muted mt-4 center">Already have an account? <Link to="/login" style={{ color: 'var(--teal-700)', fontWeight: 600 }}>Sign in</Link></p>
        </div>
      </main>
    </div>
  )
}
