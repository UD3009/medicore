import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icons'
import { symptomMap, departments } from '../../data/mock'

function DeptIcon({ name, ...p }) { const C = Icon[name] || Icon.Cross; return <C {...p} /> }

export default function FindCare() {
  const [picked, setPicked] = useState(null)
  const dept = picked ? departments.find((d) => d.id === picked.deptId) : null

  return (
    <div className="section">
      <div className="container">
        <div className="sec-head center">
          <span className="eyebrow" style={{ justifyContent: 'center' }}>Find Care · Flagship feature</span>
          <h2>Not sure which specialist you need?</h2>
          <p className="lead">Tell us what's going on. We'll point you to the right department and
            the doctors who can help — no medical jargon required.</p>
        </div>

        <div className="flag-note" style={{ maxWidth: 720, margin: '0 auto var(--sp-6)' }}>
          <b>How this works:</b> Find Care maps everyday symptoms to the correct hospital department,
          so you never have to guess. It's the fastest way from "something's wrong" to "booked with the right person."
        </div>

        <div className="grid g-2" style={{ gap: 'var(--sp-6)', alignItems: 'start' }}>
          {/* Symptom picker */}
          <div className="card">
            <h3 style={{ marginBottom: 'var(--sp-4)' }}>What are you experiencing?</h3>
            <div className="symptom-grid">
              {symptomMap.map((s) => (
                <button key={s.symptom}
                  className={`symptom-btn ${picked?.symptom === s.symptom ? 'is-active' : ''}`}
                  onClick={() => setPicked(s)}
                  style={picked?.symptom === s.symptom ? { borderColor: 'var(--teal-700)', background: 'var(--teal-050)' } : undefined}>
                  <span>{s.symptom}</span>
                  <Icon.Arrow className="arr" />
                </button>
              ))}
            </div>
          </div>

          {/* Result */}
          <div style={{ position: 'sticky', top: 90 }}>
            {!dept ? (
              <div className="card center" style={{ padding: 'var(--sp-8)' }}>
                <div className="big-icon" style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--teal-100)', color: 'var(--teal-700)', display: 'grid', placeItems: 'center', fontSize: '2rem', margin: '0 auto var(--sp-4)' }}>
                  <Icon.Stethoscope />
                </div>
                <h3>Pick a symptom to begin</h3>
                <p className="muted mt-2">Your recommended department will appear here with a direct link to book.</p>
              </div>
            ) : (
              <div className="result-card rise">
                <div className="big-icon" style={{ background: dept.color }}><DeptIcon name={dept.icon} /></div>
                <span className="badge badge-info">Recommended department</span>
                <h2 style={{ fontSize: 'var(--step-2)', marginTop: 'var(--sp-3)' }}>{dept.name}</h2>
                <p className="muted mt-2">{dept.blurb}</p>
                <div className="flex gap-3" style={{ justifyContent: 'center', marginTop: 'var(--sp-5)', flexWrap: 'wrap' }}>
                  <Link to={`/doctors?dept=${dept.id}`} className="btn btn-primary"><Icon.Users /> See {dept.name} doctors</Link>
                  <Link to="/emergency" className="btn btn-ghost">Is this urgent?</Link>
                </div>
              </div>
            )}
            <div className="flag-note mt-4">
              <b>When in doubt, don't wait.</b> If symptoms are severe or sudden — chest pain, trouble breathing,
              loss of consciousness — go straight to <Link to="/emergency" style={{ color: 'var(--alert-600)', fontWeight: 700 }}>Emergency</Link>.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
