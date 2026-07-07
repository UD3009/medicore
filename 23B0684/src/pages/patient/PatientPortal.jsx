import { useState } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import DashLayout, { StatCard, PageHead } from '../../components/DashLayout'
import Icon from '../../components/Icons'
import { useToast } from '../../components/Toast'
import endpoints, { currency } from '../../api/endpoints'
import { useApi, Loading } from '../../api/useApi'
import { useAuth } from '../../auth/AuthContext'

const NAV = [
  { to: '/patient', label: 'Overview', icon: 'Grid', end: true },
  { to: '/patient/book', label: 'Book appointment', icon: 'Calendar' },
  { to: '/patient/appointments', label: 'My appointments', icon: 'Clock' },
  { to: '/patient/bills', label: 'My bills', icon: 'Receipt' },
  { to: '/patient/profile', label: 'My profile', icon: 'User' },
]

const statusBadge = (s) => {
  const map = { Confirmed: 'badge-ok', Completed: 'badge-info', Pending: 'badge-warn', Paid: 'badge-ok', Partial: 'badge-warn', Unpaid: 'badge-alert' }
  return `badge ${map[s] || 'badge-muted'} badge-dot`
}

function Overview() {
  const { user } = useAuth()
  const { data: mine = [], loading: l1 } = useApi(() => endpoints.visits(), [], [])
  const { data: myBills = [], loading: l2 } = useApi(() => endpoints.bills(), [], [])
  const upcoming = mine.filter(a => a.status !== 'Completed')
  if (l1 || l2) return <Loading label="Loading your dashboard…" />
  return (
    <>
      <PageHead title={`Hello, ${user?.name?.split(' ')[0] || 'there'}`} sub="Here's a quick look at your care." />
      <div className="stat-grid">
        <StatCard icon="Calendar" label="Upcoming visits" value={upcoming.length} tone="teal" />
        <StatCard icon="Receipt" label="Open bills" value={myBills.filter(b=>b.payment!=='Paid').length} tone="coral" />
        <StatCard icon="CheckCircle" label="Past visits" value={mine.filter(a=>a.status==='Completed').length} tone="ok" />
        <StatCard icon="Shield" label="Insurance" value="Active" tone="teal" />
      </div>

      <div className="dash-cols mt-6">
        <div className="panel">
          <div className="panel__head"><h3>Upcoming appointments</h3><Link to="/patient/appointments" className="btn btn-ghost btn-sm">View all</Link></div>
          <div className="panel__body flush">
            {upcoming.length === 0 ? (
              <div className="empty"><div className="empty__icon"><Icon.Calendar /></div><h3>No upcoming visits</h3><p className="muted mt-2">Book a specialist whenever you're ready.</p><Link to="/patient/book" className="btn btn-accent mt-4">Book now</Link></div>
            ) : (
              <div className="table-wrap" style={{ border: 'none' }}>
                <table className="tbl">
                  <thead><tr><th>Doctor</th><th>Department</th><th>Date & time</th><th>Status</th></tr></thead>
                  <tbody>
                    {upcoming.map(a => (
                      <tr key={a.id}>
                        <td style={{ fontWeight: 600 }}>{a.doctor}</td>
                        <td>{a.dept}</td>
                        <td>{a.date} · {a.time}</td>
                        <td><span className={statusBadge(a.status)}>{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel__head"><h3>Quick actions</h3></div>
          <div className="panel__body stack">
            <Link to="/patient/book" className="btn btn-primary btn-block"><Icon.Calendar /> Book appointment</Link>
            <Link to="/find-care" className="btn btn-ghost btn-block"><Icon.Search /> Find the right care</Link>
            <Link to="/patient/bills" className="btn btn-ghost btn-block"><Icon.Receipt /> Pay a bill</Link>
            <div className="flag-note mt-2" style={{ fontSize: 'var(--step--1)' }}>
              <b>Tip:</b> Your bill updates live as you're treated — no surprises at checkout.
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function Book() {
  const { push } = useToast()
  const [step, setStep] = useState(1)
  const [sel, setSel] = useState({ dept: '', doctor: '', type: 'OPD', date: '', time: '', reason: '' })
  const [busy, setBusy] = useState(false)
  const slots = ['09:00','09:30','10:00','10:30','11:15','12:00','14:00','15:30','16:00']
  const { data: doctors = [] } = useApi(() => endpoints.doctors(), [], [])
  const { data: departments = [] } = useApi(() => endpoints.departments(), [], [])
  const deptDoctors = sel.dept ? doctors.filter(d => d.deptId === Number(sel.dept)) : doctors
  const set = (k) => (e) => setSel({ ...sel, [k]: e.target.value })

  const confirm = async () => {
    setBusy(true)
    const doc = doctors.find(d => d.id === Number(sel.doctor))
    try {
      await endpoints.createVisit({
        doctor: Number(sel.doctor), department: doc?.deptId,
        visit_type: sel.type, scheduled_at: `${sel.date}T${sel.time}:00`,
        reason: sel.reason,
      })
      push('Appointment booked! You\'ll get a reminder before your visit.')
      setStep(4)
    } catch (e) {
      push('Could not book — please check the details and try again.')
    } finally { setBusy(false) }
  }

  return (
    <>
      <PageHead title="Book an appointment" sub="Three quick steps. It really does take under a minute." />
      {/* progress */}
      <div className="flex gap-2 items-center" style={{ marginBottom: 'var(--sp-6)' }}>
        {[1,2,3].map(n => (
          <div key={n} className="flex items-center gap-2" style={{ flex: 1 }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 'var(--step--1)',
              background: step >= n ? 'var(--teal-700)' : 'var(--sand-100)', color: step >= n ? '#fff' : 'var(--ink-400)', flexShrink: 0 }}>
              {step > n ? '✓' : n}
            </div>
            <span style={{ fontSize: 'var(--step--1)', fontWeight: 600, color: step >= n ? 'var(--teal-900)' : 'var(--ink-400)' }}>
              {n === 1 ? 'Choose doctor' : n === 2 ? 'Pick a time' : 'Confirm'}
            </span>
            {n < 3 && <div style={{ flex: 1, height: 2, background: step > n ? 'var(--teal-500)' : 'var(--line)' }} />}
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel__body">
          {step === 1 && (
            <div className="stack">
              <div className="field">
                <label>Department</label>
                <select className="select" value={sel.dept} onChange={set('dept')}>
                  <option value="">Any department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <label style={{ fontWeight: 600, fontSize: 'var(--step--1)', color: 'var(--ink-600)' }}>Select a doctor</label>
              <div className="grid g-2" style={{ gap: 'var(--sp-3)' }}>
                {deptDoctors.map(d => (
                  <button key={d.id} onClick={() => setSel({ ...sel, doctor: String(d.id), dept: String(d.deptId) })}
                    className="card" style={{ textAlign: 'left', cursor: 'pointer', borderColor: sel.doctor === String(d.id) ? 'var(--teal-700)' : 'var(--line)', borderWidth: sel.doctor === String(d.id) ? 2 : 1, boxShadow: sel.doctor === String(d.id) ? '0 0 0 3px var(--teal-100)' : undefined }}>
                    <div className="flex gap-3 items-center">
                      <div className="doc-avatar" style={{ width: 48, height: 48, fontSize: '1.1rem' }}>{d.name.split(' ')[1]?.[0]}</div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--teal-900)' }}>{d.name}</div>
                        <div className="spec" style={{ fontSize: 'var(--step--1)' }}>{d.specialization}</div>
                        <div className="flex gap-2 mt-2"><span className={`badge ${d.availType==='ok'?'badge-ok':'badge-warn'} badge-dot`} style={{ fontSize: '0.7rem' }}>{d.avail}</span><span className="muted" style={{ fontSize: 'var(--step--1)' }}>{currency(d.fee)}</span></div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-4">
                <span />
                <button className="btn btn-primary" disabled={!sel.doctor} onClick={() => setStep(2)}>Continue <Icon.Arrow /></button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="stack">
              <div className="grid g-2" style={{ gap: 'var(--sp-4)' }}>
                <div className="field">
                  <label>Visit type</label>
                  <select className="select" value={sel.type} onChange={set('type')}>
                    <option>OPD</option><option>IPD</option><option>Emergency</option>
                  </select>
                </div>
                <div className="field">
                  <label>Date</label>
                  <input className="input" type="date" value={sel.date} onChange={set('date')} />
                </div>
              </div>
              <div className="field">
                <label>Available time slots</label>
                <div className="flex gap-2 wrap">
                  {slots.map(s => (
                    <button key={s} onClick={() => setSel({ ...sel, time: s })}
                      className={`btn ${sel.time === s ? 'btn-primary' : 'btn-ghost'} btn-sm`}>{s}</button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Reason for visit</label>
                <textarea className="textarea" value={sel.reason} onChange={set('reason')} placeholder="Briefly, what brings you in?" />
              </div>
              <div className="flex justify-between mt-4">
                <button className="btn btn-ghost" onClick={() => setStep(1)}>Back</button>
                <button className="btn btn-primary" disabled={!sel.date || !sel.time} onClick={() => setStep(3)}>Review <Icon.Arrow /></button>
              </div>
            </div>
          )}

          {step === 3 && (() => {
            const doc = doctors.find(d => d.id === Number(sel.doctor))
            return (
              <div className="stack">
                <h3>Confirm your appointment</h3>
                <div className="card" style={{ background: 'var(--teal-050)' }}>
                  <div className="bill-line"><span className="muted">Doctor</span><b>{doc?.name}</b></div>
                  <div className="bill-line"><span className="muted">Department</span><b>{doc?.dept}</b></div>
                  <div className="bill-line"><span className="muted">Visit type</span><b>{sel.type}</b></div>
                  <div className="bill-line"><span className="muted">When</span><b>{sel.date} · {sel.time}</b></div>
                  <div className="bill-line"><span className="muted">Consultation fee</span><b>{currency(doc?.fee || 0)}</b></div>
                </div>
                <div className="flex justify-between mt-4">
                  <button className="btn btn-ghost" onClick={() => setStep(2)}>Back</button>
                  <button className="btn btn-accent" onClick={confirm} disabled={busy}>{busy ? 'Booking…' : <><Icon.Check /> Confirm booking</>}</button>
                </div>
              </div>
            )
          })()}

          {step === 4 && (
            <div className="empty">
              <div className="empty__icon" style={{ color: 'var(--ok-600)' }}><Icon.CheckCircle /></div>
              <h2>You're booked!</h2>
              <p className="muted mt-2">A confirmation is on its way. You can view or change this any time under My appointments.</p>
              <div className="flex gap-3 mt-4" style={{ justifyContent: 'center' }}>
                <Link to="/patient/appointments" className="btn btn-primary">View my appointments</Link>
                <button className="btn btn-ghost" onClick={() => { setStep(1); setSel({ dept: '', doctor: '', type: 'OPD', date: '', time: '', reason: '' }) }}>Book another</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function Appointments() {
  const { data: mine = [], loading } = useApi(() => endpoints.visits(), [], [])
  if (loading) return <Loading label="Loading appointments…" />
  return (
    <>
      <PageHead title="My appointments" sub="Every visit, past and upcoming." action={<Link to="/patient/book" className="btn btn-accent"><Icon.Plus /> Book new</Link>} />
      <div className="panel"><div className="panel__body flush">
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="tbl">
            <thead><tr><th>Ref</th><th>Doctor</th><th>Department</th><th>Type</th><th>Date & time</th><th>Reason</th><th>Status</th></tr></thead>
            <tbody>
              {mine.map(a => (
                <tr key={a.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 'var(--step--1)' }}>{a.id}</td>
                  <td style={{ fontWeight: 600 }}>{a.doctor}</td>
                  <td>{a.dept}</td>
                  <td><span className="badge badge-muted">{a.type}</span></td>
                  <td>{a.date} · {a.time}</td>
                  <td className="muted">{a.reason}</td>
                  <td><span className={statusBadge(a.status)}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}

function Bills() {
  const { push } = useToast()
  const { data: myBills = [], loading, reload } = useApi(() => endpoints.bills(), [], [])
  const [openBill, setOpenBill] = useState(null)
  const [paying, setPaying] = useState(null)

  const payBill = async (b) => {
    setPaying(b.id)
    const res = await endpoints.pay({ bill: b.rawId, amount: b.net, mode: 'UPI' })
    setPaying(null)
    push(res.ok ? `Payment successful — ${res.payment?.txn_id}` : (res.message || 'Payment failed — please retry'))
    if (res.ok) reload()
  }

  if (loading) return <Loading label="Loading your bills…" />
  return (
    <>
      <PageHead title="My bills" sub="Itemised and transparent — see exactly what you're paying for." />
      {myBills.length === 0 && <div className="panel"><div className="empty"><div className="empty__icon"><Icon.Receipt /></div><h3>No bills yet</h3><p className="muted mt-2">Bills appear here after a visit.</p></div></div>}
      <div className="stack">
        {myBills.map(b => (
          <div key={b.id} className="panel">
            <div className="panel__head">
              <div>
                <div className="flex gap-3 items-center wrap">
                  <h3 style={{ fontFamily: 'monospace', fontSize: 'var(--step-1)' }}>{b.id}</h3>
                  <span className={statusBadge(b.payment)}>{b.payment}</span>
                  <span className="badge badge-muted">{b.status}</span>
                </div>
                <p className="muted mt-2" style={{ fontSize: 'var(--step--1)' }}>Visit {b.visit} · {b.date}</p>
              </div>
              <div className="flex gap-2 items-center">
                <div style={{ textAlign: 'right' }}>
                  <div className="muted" style={{ fontSize: 'var(--step--1)' }}>Net payable</div>
                  <div className="bill-total" style={{ padding: 0, margin: 0, border: 'none' }}><span className="amt" style={{ fontSize: 'var(--step-1)' }}>{currency(b.net)}</span></div>
                </div>
              </div>
            </div>
            <div className="panel__body">
              <button className="btn btn-ghost btn-sm" onClick={() => setOpenBill(openBill === b.id ? null : b.id)}>
                {openBill === b.id ? 'Hide' : 'View'} itemised charges <Icon.ChevronDown style={{ transform: openBill === b.id ? 'rotate(180deg)' : 'none', transition: '.2s' }} />
              </button>
              {openBill === b.id && (
                <div className="mt-4">
                  {b.items.map((it, i) => (
                    <div key={i} className="bill-line">
                      <div><div style={{ fontWeight: 600 }}>{it.service}</div><div className="muted" style={{ fontSize: 'var(--step--1)' }}>{it.qty} × {currency(it.price)} · {it.by}</div></div>
                      <b>{currency(it.total)}</b>
                    </div>
                  ))}
                  <div className="bill-line"><span className="muted">Subtotal</span><span>{currency(b.subtotal)}</span></div>
                  <div className="bill-line"><span className="muted">Discount</span><span style={{ color: 'var(--ok-600)' }}>−{currency(b.discount)}</span></div>
                  <div className="bill-line"><span className="muted">Tax (GST)</span><span>{currency(b.tax)}</span></div>
                  <div className="bill-total"><b>Total payable</b><span className="amt">{currency(b.net)}</span></div>
                </div>
              )}
              {b.payment !== 'Paid' && (
                <button className="btn btn-accent mt-4" onClick={() => payBill(b)} disabled={paying === b.id}>{paying === b.id ? 'Processing…' : <><Icon.Receipt /> Pay {currency(b.net)}</>}</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function Profile() {
  const { user } = useAuth()
  const rows = [
    ['UHID', user?.uhid || 'UH-100234'], ['Full name', user?.name || 'Riya Sharma'],
    ['Email', user?.email || 'patient@medicore.demo'], ['Phone', '+91 98765 43210'],
    ['Date of birth', '1994-03-12'], ['Gender', 'Female'], ['Blood group', 'O+'],
    ['Insurance ID', 'INS-99120 · Star Health'], ['Address', '48 Bandra West, Mumbai 400050'],
  ]
  return (
    <>
      <PageHead title="My profile" sub="Your details, kept safe and always yours." action={<button className="btn btn-ghost">Edit</button>} />
      <div className="panel"><div className="panel__body">
        <div className="grid g-2" style={{ gap: 'var(--sp-4)' }}>
          {rows.map(([k, v]) => (
            <div key={k} style={{ padding: 'var(--sp-3) 0', borderBottom: '1px solid var(--line)' }}>
              <div className="muted" style={{ fontSize: 'var(--step--1)' }}>{k}</div>
              <div style={{ fontWeight: 600, color: 'var(--teal-900)', marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
      </div></div>
    </>
  )
}

export default function PatientPortal() {
  return (
    <DashLayout nav={NAV} roleLabel="Patient portal">
      <Routes>
        <Route index element={<Overview />} />
        <Route path="book" element={<Book />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="bills" element={<Bills />} />
        <Route path="profile" element={<Profile />} />
      </Routes>
    </DashLayout>
  )
}
