import { Link } from 'react-router-dom'
import Icon from '../../components/Icons'
import { stats } from '../../data/mock'

export default function About() {
  const values = [
    { icon: 'Heart', t: 'Care first', d: 'Every decision starts with the person in front of us, not the paperwork behind them.' },
    { icon: 'Shield', t: 'Trust by design', d: 'Clear bills, honest timelines, and records that belong to you.' },
    { icon: 'Sparkle', t: 'Quietly modern', d: 'The latest diagnostics and a system that just works, without the noise.' },
  ]
  return (
    <>
      <section className="section" style={{ background: 'var(--teal-050)' }}>
        <div className="container">
          <div className="grid g-2" style={{ alignItems: 'center', gap: 'var(--sp-8)' }}>
            <div>
              <span className="eyebrow">About MediCore</span>
              <h1 style={{ marginBlock: 'var(--sp-4)' }}>A hospital that treats software as part of the care.</h1>
              <p className="lead">Since 1994, MediCore has grown from a single clinic on Marine Drive into a
                connected network of specialists — but the promise hasn't changed: care that's kind,
                competent, and never makes you chase it.</p>
              <div className="hero__trust" style={{ marginTop: 'var(--sp-6)' }}>
                <div><div className="num">{stats.patients.toLocaleString('en-IN')}+</div><div className="lbl">Patients cared for</div></div>
                <div><div className="num">{stats.beds}</div><div className="lbl">Beds</div></div>
                <div><div className="num">30+</div><div className="lbl">Years of care</div></div>
              </div>
            </div>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(150deg, var(--teal-500), var(--teal-900))', minHeight: 320, display: 'grid', placeItems: 'center', color: '#fff', textAlign: 'center', padding: 'var(--sp-7)' }}>
                <div>
                  <Icon.Cross style={{ fontSize: '3rem', color: 'var(--coral-500)' }} />
                  <p className="quote" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 'var(--step-2)', marginTop: 'var(--sp-4)', maxWidth: '22ch', marginInline: 'auto' }}>
                    "The best hospital is the one you never have to fight to be heard in."
                  </p>
                  <div style={{ marginTop: 'var(--sp-4)', opacity: .8, fontSize: 'var(--step--1)' }}>— MediCore founding principle</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="sec-head center">
            <span className="eyebrow" style={{ justifyContent: 'center' }}>What we stand for</span>
            <h2>Three things we refuse to compromise on</h2>
          </div>
          <div className="grid g-3">
            {values.map((v) => {
              const C = Icon[v.icon]
              return (
                <div key={v.t} className="card card-hover">
                  <div style={{ color: 'var(--coral-600)', fontSize: '1.8rem', marginBottom: 'var(--sp-3)' }}><C /></div>
                  <h3>{v.t}</h3>
                  <p className="muted mt-2">{v.d}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="cta-band">
            <h2>Come see the difference</h2>
            <p>Book a visit, or reach out with any question. We're glad you're here.</p>
            <div className="flex gap-3" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/doctors" className="btn btn-accent btn-lg">Book an appointment</Link>
              <Link to="/contact" className="btn btn-ghost btn-lg" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.3)' }}>Contact us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
