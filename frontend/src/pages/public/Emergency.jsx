import Icon from '../../components/Icons'

export default function Emergency() {
  const services = [
    { icon: 'Ambulance', t: 'Ambulance dispatch', d: 'Average response time under 12 minutes across central Mumbai.' },
    { icon: 'Heart', t: 'Cardiac emergency', d: '24/7 cath lab and on-call interventional cardiology team.' },
    { icon: 'Brain', t: 'Stroke unit', d: 'Rapid imaging and clot-response protocol, every minute counts.' },
    { icon: 'Bone', t: 'Trauma & fractures', d: 'Dedicated trauma bay with orthopedic surgeons on standby.' },
    { icon: 'Baby', t: 'Pediatric emergency', d: 'Child-specialist ER staff and equipment, round the clock.' },
    { icon: 'Pulse', t: 'Critical care ICU', d: '240 beds including specialised intensive-care units.' },
  ]
  return (
    <div className="emg section">
      <div className="container">
        <div className="emg__banner">
          <div className="ring"><Icon.Ambulance /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 'var(--step--1)', letterSpacing: '.1em', textTransform: 'uppercase', opacity: .85 }}>In an emergency, call now</div>
            <div className="num">108 · +91 22 4000 9111</div>
            <div style={{ opacity: .9, marginTop: 4 }}>Our emergency line is staffed 24 hours, every day of the year.</div>
          </div>
          <a href="tel:+912240009111" className="btn" style={{ background: '#fff', color: 'var(--alert-600)', fontWeight: 700 }}>
            <Icon.Phone /> Call emergency
          </a>
        </div>

        <div className="sec-head" style={{ marginTop: 'var(--sp-8)' }}>
          <span className="eyebrow" style={{ color: 'var(--alert-600)' }}>Emergency services</span>
          <h2>We're ready, whatever the hour</h2>
          <p className="lead">If you or someone near you shows any of these signs, treat it as an emergency.
            Don't drive yourself — call us and we'll come to you.</p>
        </div>

        <div className="emg__grid">
          {services.map((s) => {
            const C = Icon[s.icon]
            return (
              <div key={s.t} className="card">
                <div style={{ color: 'var(--alert-600)', fontSize: '1.6rem', marginBottom: 'var(--sp-3)' }}><C /></div>
                <h3 style={{ fontSize: 'var(--step-1)' }}>{s.t}</h3>
                <p className="muted mt-2">{s.d}</p>
              </div>
            )
          })}
        </div>

        <div className="card mt-6" style={{ borderLeft: '4px solid var(--alert-600)' }}>
          <h3>Warning signs that mean "call now"</h3>
          <div className="grid g-2 mt-4" style={{ gap: 'var(--sp-2)' }}>
            {['Chest pain or pressure', 'Difficulty breathing', 'Sudden weakness or slurred speech',
              'Severe bleeding', 'Loss of consciousness', 'Severe allergic reaction'].map((w) => (
              <div key={w} className="flex items-center gap-2">
                <Icon.CheckCircle style={{ color: 'var(--alert-600)', flexShrink: 0 }} /> <span>{w}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
