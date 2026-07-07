import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icons'
import endpoints, { currency } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { doctors as mockDoctors, departments as mockDepts } from '../../data/mock'

export default function Doctors() {
  const [params, setParams] = useSearchParams()
  const deptParam = params.get('dept')
  const [q, setQ] = useState('')
  const [dept, setDept] = useState(deptParam ? Number(deptParam) : 0)
  const { data: doctors } = useApi(() => endpoints.doctors(), [], mockDoctors)
  const { data: departments } = useApi(() => endpoints.departments(), [], mockDepts)

  const filtered = useMemo(() => {
    return doctors.filter((d) => {
      const okDept = dept ? d.deptId === dept : true
      const okQ = q ? (d.name + d.specialization + d.dept).toLowerCase().includes(q.toLowerCase()) : true
      return okDept && okQ
    })
  }, [q, dept])

  const setDeptAndUrl = (id) => {
    setDept(id)
    if (id) setParams({ dept: String(id) }); else setParams({})
  }

  return (
    <div className="section">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow">Our people</span>
          <h2>Find a doctor</h2>
          <p className="lead">Search by name or specialty, or filter by department. Booking opens after you sign in.</p>
        </div>

        {/* Filters */}
        <div className="card" style={{ marginBottom: 'var(--sp-6)' }}>
          <div className="flex gap-4 wrap items-center">
            <div className="field" style={{ flex: '1 1 260px' }}>
              <label>Search</label>
              <div style={{ position: 'relative' }}>
                <Icon.Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-400)' }} />
                <input className="input" style={{ paddingLeft: 38 }} placeholder="Name or specialty…"
                  value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
            </div>
            <div className="field" style={{ flex: '1 1 220px' }}>
              <label>Department</label>
              <select className="select" value={dept} onChange={(e) => setDeptAndUrl(Number(e.target.value))}>
                <option value={0}>All departments</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--sp-4)' }}>
          <span className="muted">{filtered.length} doctor{filtered.length !== 1 ? 's' : ''} found</span>
        </div>

        {filtered.length === 0 ? (
          <div className="card center" style={{ padding: 'var(--sp-8)' }}>
            <div style={{ fontSize: '2.4rem', color: 'var(--teal-300)', marginBottom: 'var(--sp-3)' }}><Icon.Search /></div>
            <h3>No doctors match that search</h3>
            <p className="muted mt-2">Try a different specialty, or clear the filters to see everyone.</p>
            <button className="btn btn-ghost mt-4" onClick={() => { setQ(''); setDeptAndUrl(0) }}>Clear filters</button>
          </div>
        ) : (
          <div className="grid g-3">
            {filtered.map((doc) => (
              <div key={doc.id} className="card card-hover doc-card">
                <div className="doc-card__top">
                  <div className="doc-avatar">{doc.name.split(' ')[1]?.[0] || 'D'}</div>
                  <div>
                    <h3>{doc.name}</h3>
                    <div className="spec">{doc.specialization}</div>
                    <div className="qual">{doc.qualification}</div>
                  </div>
                </div>
                <p className="muted" style={{ fontSize: 'var(--step--1)', marginTop: 'var(--sp-3)' }}>{doc.bio}</p>
                <div className="doc-card__meta">
                  <span><Icon.Star style={{ color: 'var(--warn-600)' }} /> <b>{doc.rating}</b></span>
                  <span><b>{doc.exp}</b> yrs</span>
                  <span className={`badge ${doc.availType === 'ok' ? 'badge-ok' : 'badge-warn'} badge-dot`}>{doc.avail}</span>
                </div>
                <div className="doc-card__foot">
                  <span className="fee">{currency(doc.fee)} <small>/ visit</small></span>
                  <Link to="/login" className="btn btn-primary btn-sm"><Icon.Calendar /> Book</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
