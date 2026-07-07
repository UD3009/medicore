import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import DashLayout, { StatCard, PageHead } from '../../components/DashLayout'
import Icon from '../../components/Icons'
import { useToast } from '../../components/Toast'
import endpoints, { currency } from '../../api/endpoints'
import { useApi, Loading } from '../../api/useApi'
import { hl7log as mockHl7 } from '../../data/mock'
import { useAuth } from '../../auth/AuthContext'

const NAV = [
  { to: '/doctor', label: 'Overview', icon: 'Grid', end: true },
  { to: '/doctor/schedule', label: 'My schedule', icon: 'Calendar' },
  { to: '/doctor/visit', label: 'Active visit', icon: 'Doc' },
  { to: '/doctor/patients', label: 'My patients', icon: 'Users' },
]

const statusBadge = (s) => {
  const map = { Confirmed: 'badge-ok', Completed: 'badge-info', Pending: 'badge-warn' }
  return `badge ${map[s] || 'badge-muted'} badge-dot`
}

function Overview() {
  const { user } = useAuth()
  const { data: visits = [], loading } = useApi(() => endpoints.visits(), [], [])
  const { data: hl7log = mockHl7 } = useApi(() => endpoints.messages(), [], mockHl7)
  const today = visits
  const completed = visits.filter(v => v.status === 'Completed').length
  if (loading) return <Loading label="Loading your day…" />
  return (
    <>
      <PageHead title={`Good morning, ${user?.name?.split(' ').slice(0,2).join(' ') || 'Doctor'}`} sub="Your day at a glance." />
      <div className="stat-grid">
        <StatCard icon="Calendar" label="Scheduled visits" value={today.length} tone="teal" />
        <StatCard icon="Users" label="Unique patients" value={new Set(visits.map(v=>v.uhid)).size} tone="coral" />
        <StatCard icon="CheckCircle" label="Completed" value={completed} tone="ok" trend="On track" />
        <StatCard icon="Clock" label="Upcoming" value={visits.filter(v=>v.status==='Confirmed').length} tone="warn" />
      </div>

      <div className="dash-cols mt-6">
        <div className="panel">
          <div className="panel__head"><h3>Your schedule</h3><span className="badge badge-info">{today.length} visits</span></div>
          <div className="panel__body flush">
            <div className="table-wrap" style={{ border: 'none' }}>
              <table className="tbl">
                <thead><tr><th>Time</th><th>Patient</th><th>Type</th><th>Reason</th><th>Status</th></tr></thead>
                <tbody>
                  {today.map(a => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 700, color: 'var(--teal-700)' }}>{a.time}</td>
                      <td style={{ fontWeight: 600 }}>{a.patient}<div className="muted" style={{ fontSize: 'var(--step--1)' }}>{a.uhid}</div></td>
                      <td><span className="badge badge-muted">{a.type}</span></td>
                      <td className="muted">{a.reason}</td>
                      <td><span className={statusBadge(a.status)}>{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel__head"><h3>System activity</h3><span className="log-tag">HL7</span></div>
          <div className="panel__body">
            {hl7log.map((l, i) => (
              <div key={i} className="log-row">
                <span className="log-tag">{l.type}</span>
                <div><div className="log-desc">{l.desc}</div><div className="log-meta">{l.dir} · {l.t}</div></div>
              </div>
            ))}
            <p className="muted mt-4" style={{ fontSize: 'var(--step--1)' }}>Live feed of hospital messaging events (registration, orders, billing).</p>
          </div>
        </div>
      </div>
    </>
  )
}

function Schedule() {
  const { data: items = [], loading, reload } = useApi(() => endpoints.visits(), [], [])
  const { push } = useToast()
  const setStatus = async (a, status) => {
    try {
      await endpoints.setVisitStatus(a.rawId, { status })
      push(`Appointment marked ${status.toLowerCase()}.`)
      reload()
    } catch { push('Could not update — please retry.') }
  }
  if (loading) return <Loading label="Loading schedule…" />
  return (
    <>
      <PageHead title="My schedule" sub="Manage appointment status as your day moves." />
      <div className="panel"><div className="panel__body flush">
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="tbl">
            <thead><tr><th>Date</th><th>Time</th><th>Patient</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map(a => (
                <tr key={a.id}>
                  <td>{a.date}</td>
                  <td style={{ fontWeight: 700, color: 'var(--teal-700)' }}>{a.time}</td>
                  <td style={{ fontWeight: 600 }}>{a.patient}</td>
                  <td className="muted">{a.reason}</td>
                  <td><span className={statusBadge(a.status)}>{a.status}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => setStatus(a, 'Confirmed')}>Confirm</button>
                      <button className="btn btn-primary btn-sm" onClick={() => setStatus(a, 'Completed')}>Complete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}

function Visit() {
  const { push } = useToast()
  const { data: services = [] } = useApi(() => endpoints.services(), [], [])
  const [charges, setCharges] = useState([
    { service: 'OPD Consultation', qty: 1, price: 900, total: 900 },
  ])
  const [diagnosis, setDiagnosis] = useState('')
  const addCharge = (svc) => setCharges([...charges, { service: svc.name, qty: 1, price: svc.price, total: svc.price }])
  const removeCharge = (i) => setCharges(charges.filter((_, idx) => idx !== i))
  const subtotal = charges.reduce((s, c) => s + c.total, 0)
  const tax = Math.round(subtotal * 0.05)

  return (
    <>
      <PageHead title="Active visit" sub="Riya Sharma · UH-100234 · Cardiology OPD" action={<span className="badge badge-ok badge-dot">In progress</span>} />
      <div className="dash-cols">
        <div className="stack">
          <div className="panel">
            <div className="panel__head"><h3>Clinical notes</h3></div>
            <div className="panel__body stack">
              <div className="field">
                <label>Diagnosis</label>
                <textarea className="textarea" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Enter diagnosis and observations…" />
              </div>
              <button className="btn btn-primary" onClick={() => push('Clinical notes saved.')}><Icon.Check /> Save notes</button>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head"><h3>Add charges</h3><span className="muted" style={{ fontSize: 'var(--step--1)' }}>from service master</span></div>
            <div className="panel__body">
              <div className="grid g-2" style={{ gap: 'var(--sp-2)' }}>
                {services.filter(s => s.active).map(s => (
                  <button key={s.id} className="symptom-btn" onClick={() => addCharge(s)}>
                    <span><div style={{ fontWeight: 600 }}>{s.name}</div><div className="muted" style={{ fontSize: 'var(--step--1)' }}>{currency(s.price)} · {s.code}</div></span>
                    <Icon.Plus className="arr" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Running bill */}
        <div className="panel" style={{ position: 'sticky', top: 80, alignSelf: 'start' }}>
          <div className="panel__head"><h3>Running bill</h3><span className="badge badge-info badge-dot">Live</span></div>
          <div className="panel__body">
            {charges.map((c, i) => (
              <div key={i} className="bill-line">
                <div><div style={{ fontWeight: 600 }}>{c.service}</div><div className="muted" style={{ fontSize: 'var(--step--1)' }}>{c.qty} × {currency(c.price)}</div></div>
                <div className="flex gap-2 items-center">
                  <b>{currency(c.total)}</b>
                  <button className="icon-btn" onClick={() => removeCharge(i)} aria-label="Remove"><Icon.Cross style={{ transform: 'rotate(45deg)' }} /></button>
                </div>
              </div>
            ))}
            <div className="bill-line"><span className="muted">Subtotal</span><span>{currency(subtotal)}</span></div>
            <div className="bill-line"><span className="muted">Tax (5%)</span><span>{currency(tax)}</span></div>
            <div className="bill-total"><b>Total</b><span className="amt">{currency(subtotal + tax)}</span></div>
            <button className="btn btn-accent btn-block mt-4" onClick={() => push('Bill finalised and sent to billing.')}><Icon.Receipt /> Finalise bill</button>
          </div>
        </div>
      </div>
    </>
  )
}

function Patients() {
  const { data: visits = [], loading } = useApi(() => endpoints.visits(), [], [])
  const unique = [...new Map(visits.map(a => [a.uhid, a])).values()]
  if (loading) return <Loading label="Loading patients…" />
  return (
    <>
      <PageHead title="My patients" sub="People currently under your care." />
      <div className="panel"><div className="panel__body flush">
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="tbl">
            <thead><tr><th>UHID</th><th>Patient</th><th>Last visit</th><th>Department</th><th></th></tr></thead>
            <tbody>
              {unique.map(a => (
                <tr key={a.uhid}>
                  <td style={{ fontFamily: 'monospace', fontSize: 'var(--step--1)' }}>{a.uhid}</td>
                  <td style={{ fontWeight: 600 }}>{a.patient}</td>
                  <td>{a.date}</td>
                  <td>{a.dept}</td>
                  <td><button className="btn btn-ghost btn-sm">View history</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}

export default function DoctorPortal() {
  return (
    <DashLayout nav={NAV} roleLabel="Doctor portal">
      <Routes>
        <Route index element={<Overview />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="visit" element={<Visit />} />
        <Route path="patients" element={<Patients />} />
      </Routes>
    </DashLayout>
  )
}
