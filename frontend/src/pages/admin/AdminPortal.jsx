import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import DashLayout, { StatCard, PageHead } from '../../components/DashLayout'
import Icon from '../../components/Icons'
import { useToast } from '../../components/Toast'
import endpoints, { currency } from '../../api/endpoints'
import { useApi, Loading } from '../../api/useApi'
import { revenue as mockRevenue, hl7log as mockHl7, stats as mockStats } from '../../data/mock'

const NAV = [
  { to: '/admin', label: 'Overview', icon: 'Grid', end: true },
  { to: '/admin/doctors', label: 'Doctors', icon: 'Stethoscope' },
  { to: '/admin/departments', label: 'Departments', icon: 'Bed' },
  { to: '/admin/services', label: 'Services & pricing', icon: 'Pill' },
  { to: '/admin/bills', label: 'All bills', icon: 'Receipt' },
  { to: '/admin/reports', label: 'Reports', icon: 'Chart' },
]

const payBadge = (s) => `badge ${({ Paid: 'badge-ok', Partial: 'badge-warn', Unpaid: 'badge-alert' })[s] || 'badge-muted'} badge-dot`

function Overview() {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const { data: rep, loading } = useApi(() => endpoints.reports(), [], null)
  const { data: hl7log = mockHl7 } = useApi(() => endpoints.messages(), [], mockHl7)
  const week = mockRevenue.week  // presentational sparkline
  const maxWeek = Math.max(...week)
  const byDept = rep?.by_dept || []
  const maxDept = Math.max(1, ...byDept.map(d => d.value))
  if (loading) return <Loading label="Loading hospital figures…" />
  return (
    <>
      <PageHead title="Hospital overview" sub="Live figures across the hospital" />
      <div className="stat-grid">
        <StatCard icon="Chart" label="Total revenue" value={currency(rep?.total_revenue)} tone="teal" trend="live" />
        <StatCard icon="Receipt" label="Outstanding" value={currency(rep?.outstanding)} tone="warn" />
        <StatCard icon="Users" label="Patients" value={rep?.patient_count ?? 0} tone="coral" />
        <StatCard icon="Calendar" label="Appointments" value={rep?.appointment_count ?? 0} tone="ok" />
      </div>

      <div className="dash-cols mt-6">
        <div className="panel">
          <div className="panel__head"><h3>Revenue trend</h3><span className="badge badge-info">this week</span></div>
          <div className="panel__body">
            <div className="bars">
              {week.map((v, i) => (
                <div key={i} className="bar" style={{ height: `${(v / maxWeek) * 100}%` }} title={currency(v)}>
                  <span className="bar__lbl">{days[i]}</span>
                </div>
              ))}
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
          </div>
        </div>
      </div>

      <div className="panel mt-6">
        <div className="panel__head"><h3>Revenue by department</h3></div>
        <div className="panel__body">
          {byDept.length === 0 && <p className="muted">No billed revenue yet.</p>}
          {byDept.map(d => (
            <div key={d.dept} className="rev-row">
              <span style={{ fontWeight: 600, fontSize: 'var(--step--1)' }}>{d.dept}</span>
              <div className="rev-track"><div className="rev-fill" style={{ width: `${(d.value / maxDept) * 100}%` }} /></div>
              <span style={{ fontWeight: 600, fontSize: 'var(--step--1)' }}>{currency(d.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

function Doctors() {
  const { data: doctors = [], loading } = useApi(() => endpoints.doctors(), [], [])
  if (loading) return <Loading label="Loading doctors…" />
  return (
    <>
      <PageHead title="Doctors" sub="Manage your clinical team." action={<button className="btn btn-accent"><Icon.Plus /> Add doctor</button>} />
      <div className="panel"><div className="panel__body flush">
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="tbl">
            <thead><tr><th>Doctor</th><th>Department</th><th>Qualification</th><th>Fee</th><th>Rating</th><th>Availability</th><th></th></tr></thead>
            <tbody>
              {doctors.map(d => (
                <tr key={d.id}>
                  <td><div className="flex gap-3 items-center"><div className="doc-avatar" style={{ width: 38, height: 38, fontSize: '0.9rem', borderRadius: 10 }}>{d.name.split(' ')[1]?.[0]}</div><b>{d.name}</b></div></td>
                  <td>{d.dept}</td>
                  <td className="muted" style={{ fontSize: 'var(--step--1)' }}>{d.qualification}</td>
                  <td>{currency(d.fee)}</td>
                  <td><span className="rating"><Icon.Star /> {d.rating}</span></td>
                  <td><span className={`badge ${d.availType==='ok'?'badge-ok':'badge-warn'} badge-dot`}>{d.avail}</span></td>
                  <td><button className="icon-btn"><Icon.Doc /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}

function Depts() {
  const { data: departments = [], loading } = useApi(() => endpoints.departments(), [], [])
  if (loading) return <Loading label="Loading departments…" />
  return (
    <>
      <PageHead title="Departments" sub="Specialties offered across the hospital." action={<button className="btn btn-accent"><Icon.Plus /> Add department</button>} />
      <div className="grid g-3">
        {departments.map(d => {
          const C = Icon[d.icon] || Icon.Cross
          return (
            <div key={d.id} className="card">
              <div className="flex justify-between items-center">
                <div className="dept-card__icon" style={{ background: d.color, marginBottom: 0, width: 44, height: 44 }}><C /></div>
                <span className="badge badge-muted">{d.doctor_count ?? d.doctors} doctors</span>
              </div>
              <h3 style={{ marginTop: 'var(--sp-3)' }}>{d.name}</h3>
              <p className="muted mt-2" style={{ fontSize: 'var(--step--1)' }}>{d.blurb}</p>
              <div className="flex gap-2 mt-4">
                <button className="btn btn-ghost btn-sm">Edit</button>
                <button className="btn btn-ghost btn-sm">View doctors</button>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

function ServicesPage() {
  const { push } = useToast()
  const { data: list = [], loading, reload } = useApi(() => endpoints.services(), [], [])
  const toggle = async (s) => {
    try { await endpoints.updateService(s.id, { active: !s.active }); push('Service updated.'); reload() }
    catch { push('Could not update service.') }
  }
  if (loading) return <Loading label="Loading services…" />
  return (
    <>
      <PageHead title="Services & pricing" sub="The price master — every billable service in one place." action={<button className="btn btn-accent"><Icon.Plus /> Add service</button>} />
      <div className="panel"><div className="panel__body flush">
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="tbl">
            <thead><tr><th>Code</th><th>Service</th><th>Category</th><th>Department</th><th>Price</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(s => (
                <tr key={s.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 'var(--step--1)' }}>{s.code}</td>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td><span className="badge badge-muted">{s.category}</span></td>
                  <td className="muted">{s.dept}</td>
                  <td style={{ fontWeight: 600 }}>{currency(s.price)}</td>
                  <td><span className={`badge ${s.active ? 'badge-ok' : 'badge-muted'} badge-dot`}>{s.active ? 'Active' : 'Inactive'}</span></td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => toggle(s)}>{s.active ? 'Disable' : 'Enable'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></div>
    </>
  )
}

function AllBills() {
  const [filter, setFilter] = useState('All')
  const { data: filtered = [], loading } = useApi(() => endpoints.bills(filter), [filter], [])
  return (
    <>
      <PageHead title="All bills" sub="Every bill across the hospital." />
      <div className="flex gap-2 mb-4" style={{ marginBottom: 'var(--sp-4)' }}>
        {['All','Paid','Partial','Unpaid'].map(f => (
          <button key={f} className={`btn ${filter === f ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      {loading ? <Loading label="Loading bills…" /> : (
      <div className="panel"><div className="panel__body flush">
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="tbl">
            <thead><tr><th>Bill</th><th>Patient</th><th>Visit</th><th>Date</th><th>Net</th><th>Status</th><th>Payment</th></tr></thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 'var(--step--1)' }}>{b.id}</td>
                  <td style={{ fontWeight: 600 }}>{b.patient}<div className="muted" style={{ fontSize: 'var(--step--1)' }}>{b.uhid}</div></td>
                  <td>{b.visit}</td>
                  <td>{b.date}</td>
                  <td style={{ fontWeight: 600 }}>{currency(b.net)}</td>
                  <td><span className="badge badge-muted">{b.status}</span></td>
                  <td><span className={payBadge(b.payment)}>{b.payment}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></div>
      )}
    </>
  )
}

function Reports() {
  const { data: rep, loading } = useApi(() => endpoints.reports(), [], null)
  const byDept = rep?.by_dept || []
  const maxDept = Math.max(1, ...byDept.map(d => d.value))
  const totalRev = rep?.total_revenue || 0
  if (loading) return <Loading label="Loading reports…" />
  return (
    <>
      <PageHead title="Reports" sub="Financial and operational summary." action={<button className="btn btn-ghost"><Icon.Doc /> Export</button>} />
      <div className="stat-grid">
        <StatCard icon="Chart" label="Total revenue" value={currency(totalRev)} tone="teal" />
        <StatCard icon="Receipt" label="Outstanding" value={currency(rep?.outstanding)} tone="warn" />
        <StatCard icon="Calendar" label="Appointments" value={rep?.appointment_count ?? 0} tone="coral" />
        <StatCard icon="Users" label="Patients" value={rep?.patient_count ?? 0} tone="ok" />
      </div>
      <div className="panel mt-6">
        <div className="panel__head"><h3>Department contribution</h3></div>
        <div className="panel__body">
          {byDept.length === 0 && <p className="muted">No billed revenue yet.</p>}
          {byDept.map(d => (
            <div key={d.dept} className="rev-row">
              <span style={{ fontWeight: 600, fontSize: 'var(--step--1)' }}>{d.dept}</span>
              <div className="rev-track"><div className="rev-fill" style={{ width: `${(d.value / maxDept) * 100}%` }} /></div>
              <span style={{ fontWeight: 600, fontSize: 'var(--step--1)' }}>{totalRev ? Math.round((d.value/totalRev)*100) : 0}%</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export default function AdminPortal() {
  return (
    <DashLayout nav={NAV} roleLabel="Admin portal">
      <Routes>
        <Route index element={<Overview />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="departments" element={<Depts />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="bills" element={<AllBills />} />
        <Route path="reports" element={<Reports />} />
      </Routes>
    </DashLayout>
  )
}
