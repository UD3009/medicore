import { useState } from 'react'
import Icon from '../../components/Icons'
import { useToast } from '../../components/Toast'

export default function Contact() {
  const { push } = useToast()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    push('Message sent — we\'ll reply within one business day.')
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  const info = [
    { icon: 'Phone', t: 'Call us', d: '+91 22 4000 1234', s: 'Mon–Sat, 8am–8pm' },
    { icon: 'Ambulance', t: 'Emergency', d: '108 · +91 22 4000 9111', s: 'Open 24/7' },
    { icon: 'Pin', t: 'Visit', d: '12 Marine Drive, Mumbai 400020', s: 'Free patient parking' },
    { icon: 'Clock', t: 'OPD hours', d: '8:00am – 8:00pm', s: 'Sunday: emergency only' },
  ]

  return (
    <div className="section">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow">Contact</span>
          <h2>We'd love to hear from you</h2>
          <p className="lead">Questions about a visit, a bill, or booking? Send a note and the right
            team will get back to you.</p>
        </div>

        <div className="grid g-2" style={{ gap: 'var(--sp-6)', alignItems: 'start' }}>
          <div className="card">
            <h3 style={{ marginBottom: 'var(--sp-4)' }}>Send a message</h3>
            <form onSubmit={submit} className="stack">
              <div className="grid g-2" style={{ gap: 'var(--sp-4)' }}>
                <div className="field">
                  <label>Your name</label>
                  <input className="input" required value={form.name} onChange={set('name')} placeholder="Full name" />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input className="input" type="email" required value={form.email} onChange={set('email')} placeholder="you@email.com" />
                </div>
              </div>
              <div className="field">
                <label>Subject</label>
                <input className="input" required value={form.subject} onChange={set('subject')} placeholder="What's this about?" />
              </div>
              <div className="field">
                <label>Message</label>
                <textarea className="textarea" required value={form.message} onChange={set('message')} placeholder="How can we help?" />
              </div>
              <button className="btn btn-accent btn-block" type="submit">Send message <Icon.Arrow /></button>
            </form>
          </div>

          <div className="stack" style={{ gap: 'var(--sp-4)' }}>
            <div className="grid g-2" style={{ gap: 'var(--sp-4)' }}>
              {info.map((i) => {
                const C = Icon[i.icon]
                const emg = i.icon === 'Ambulance'
                return (
                  <div key={i.t} className="card" style={emg ? { borderColor: 'var(--alert-600)', borderWidth: 1.5 } : undefined}>
                    <div style={{ color: emg ? 'var(--alert-600)' : 'var(--teal-700)', fontSize: '1.4rem', marginBottom: 'var(--sp-2)' }}><C /></div>
                    <div style={{ fontWeight: 700, color: 'var(--teal-900)' }}>{i.t}</div>
                    <div style={{ fontWeight: 600, marginTop: 2 }}>{i.d}</div>
                    <div className="muted" style={{ fontSize: 'var(--step--1)' }}>{i.s}</div>
                  </div>
                )
              })}
            </div>
            <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 220 }}>
              <div style={{ background: 'linear-gradient(150deg, var(--teal-100), var(--teal-050))', height: '100%', minHeight: 220, display: 'grid', placeItems: 'center', color: 'var(--teal-700)' }}>
                <div className="center">
                  <Icon.Pin style={{ fontSize: '2.4rem' }} />
                  <p style={{ fontWeight: 600, marginTop: 'var(--sp-2)' }}>12 Marine Drive, Mumbai</p>
                  <p className="muted" style={{ fontSize: 'var(--step--1)' }}>Map preview</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
