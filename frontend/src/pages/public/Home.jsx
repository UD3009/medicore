import { Link } from 'react-router-dom'
import Icon from '../../components/Icons'
import endpoints, { currency } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { departments as mockDepts, doctors as mockDoctors, stats } from '../../data/mock'

function DeptIcon({ name, ...p }) { const C = Icon[name] || Icon.Cross; return <C {...p} /> }

export default function Home() {
  const { data: departments } = useApi(() => endpoints.departments(), [], mockDepts)
  const { data: doctors } = useApi(() => endpoints.doctors(), [], mockDoctors)
  const featuredDepts = (departments || []).slice(0, 6)
  const featuredDocs = (doctors || []).slice(0, 3)

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="container hero__inner">
          <div>
            <span className="eyebrow rise">Mumbai · Since 1994</span>
            <h1 className="hero__title rise-2">
              Care that feels<br /><em>human</em>, run like clockwork.
            </h1>
            <p className="hero__sub rise-3">
              Book a specialist in under a minute, keep every visit and bill in one place,
              and reach us the moment it matters. That's MediCore.
            </p>
            <div className="hero__cta rise-3">
              <Link to="/doctors" className="btn btn-accent btn-lg"><Icon.Calendar /> Book an appointment</Link>
              <Link to="/find-care" className="btn btn-ghost btn-lg"><Icon.Search /> Not sure where to go?</Link>
            </div>
            <div className="hero__trust rise-4">
              <div><div className="num">{stats.doctors}</div><div className="lbl">Specialists</div></div>
              <div><div className="num">{stats.departments}</div><div className="lbl">Departments</div></div>
              <div><div className="num">{stats.satisfaction}%</div><div className="lbl">Would recommend</div></div>
              <div><div className="num">24/7</div><div className="lbl">Emergency</div></div>
            </div>
          </div>

          <div className="hero__visual rise-3">
            <div className="hero__blob" aria-hidden />
            <div className="hero__card hero__card--main">
              <div className="hc-doc">
                <div className="hc-avatar"><Icon.Stethoscope /></div>
                <div>
                  <strong style={{ color: 'var(--teal-900)' }}>Dr. Ananya Rao</strong>
                  <div className="muted" style={{ fontSize: 'var(--step--1)' }}>Interventional Cardiologist</div>
                </div>
              </div>
              <div className="flex items-center justify-between" style={{ marginTop: 'var(--sp-4)' }}>
                <span className="badge badge-ok badge-dot">Available today</span>
                <span className="rating"><Icon.Star /> 4.9</span>
              </div>
            </div>
            <div className="hero__card hero__card--pulse">
              <div className="ring"><Icon.Pulse /></div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--teal-900)' }}>Live bill</div>
                <div className="muted" style={{ fontSize: 'var(--step--1)' }}>Updates as you're treated</div>
              </div>
            </div>
            <div className="hero__card hero__card--stat">
              <div className="big">&lt; 60s</div>
              <div style={{ fontSize: 'var(--step--1)', color: 'rgba(255,255,255,.8)' }}>to book a visit</div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="section-sm">
        <div className="container">
          <div className="grid g-4">
            {[
              { icon: 'Calendar', t: 'Book in seconds', d: 'Pick a doctor, choose a slot, done. No phone queues.' },
              { icon: 'Receipt', t: 'One clear bill', d: 'Every charge itemised and visible, in real time.' },
              { icon: 'Shield', t: 'Insurance made simple', d: 'Cashless and reimbursement, tracked start to finish.' },
              { icon: 'Ambulance', t: 'Ready when it matters', d: '24/7 emergency response with one tap to call.' },
            ].map((f) => {
              const C = Icon[f.icon]
              return (
                <div key={f.t} className="card card-hover">
                  <div style={{ color: 'var(--teal-700)', fontSize: '1.6rem', marginBottom: 'var(--sp-3)' }}><C /></div>
                  <h3 style={{ fontSize: 'var(--step-1)' }}>{f.t}</h3>
                  <p className="muted" style={{ marginTop: 6 }}>{f.d}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* DEPARTMENTS */}
      <section className="section" style={{ background: 'var(--teal-050)' }}>
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Specialties</span>
            <h2>Find the right team for what you're feeling</h2>
            <p className="lead">Eight departments, each led by senior consultants and backed by modern diagnostics.</p>
          </div>
          <div className="grid g-3">
            {featuredDepts.map((d) => (
              <Link to={`/doctors?dept=${d.id}`} key={d.id} className="card card-hover dept-card">
                <div className="dept-card__icon" style={{ background: d.color }}><DeptIcon name={d.icon} /></div>
                <span className="tag">{d.tagline}</span>
                <h3>{d.name}</h3>
                <p>{d.blurb}</p>
                <div className="dept-card__foot">
                  <span className="muted" style={{ fontSize: 'var(--step--1)' }}>{d.doctor_count ?? d.doctors} specialists</span>
                  <span className="link">See doctors <Icon.Arrow /></span>
                </div>
              </Link>
            ))}
          </div>
          <div className="center mt-6">
            <Link to="/departments" className="btn btn-ghost">View all departments <Icon.Arrow /></Link>
          </div>
        </div>
      </section>

      {/* DOCTORS */}
      <section className="section">
        <div className="container">
          <div className="flex items-center justify-between wrap" style={{ marginBottom: 'var(--sp-6)', gap: 'var(--sp-4)' }}>
            <div className="sec-head" style={{ marginBottom: 0 }}>
              <span className="eyebrow">Our people</span>
              <h2>Meet a few of our specialists</h2>
            </div>
            <Link to="/doctors" className="btn btn-ghost">All doctors <Icon.Arrow /></Link>
          </div>
          <div className="grid g-3">
            {featuredDocs.map((doc) => (
              <div key={doc.id} className="card card-hover doc-card">
                <div className="doc-card__top">
                  <div className="doc-avatar">{doc.name.split(' ')[1]?.[0] || 'D'}</div>
                  <div>
                    <h3>{doc.name}</h3>
                    <div className="spec">{doc.specialization}</div>
                    <div className="qual">{doc.qualification}</div>
                  </div>
                </div>
                <div className="doc-card__meta">
                  <span><Icon.Star style={{ color: 'var(--warn-600)' }} /> <b>{doc.rating}</b></span>
                  <span><b>{doc.exp}</b> yrs exp</span>
                  <span className={`badge ${doc.availType === 'ok' ? 'badge-ok' : 'badge-warn'} badge-dot`}>{doc.avail}</span>
                </div>
                <div className="doc-card__foot">
                  <span className="fee">{currency(doc.fee)} <small>/ visit</small></span>
                  <Link to="/login" className="btn btn-primary btn-sm">Book</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" style={{ background: 'var(--sand-100)' }}>
        <div className="container">
          <div className="grid g-2" style={{ alignItems: 'center', gap: 'var(--sp-8)' }}>
            <div className="sec-head" style={{ marginBottom: 0 }}>
              <span className="eyebrow">How it works</span>
              <h2>From "I should see someone" to booked — in three steps</h2>
              <p className="lead">No accounts to chase, no paperwork to print. Everything you need travels with you.</p>
              <Link to="/register" className="btn btn-accent mt-6">Create your account <Icon.Arrow /></Link>
            </div>
            <div className="steps stack" style={{ gap: 'var(--sp-6)' }}>
              <div className="step">
                <div className="step__num" />
                <div><h3>Pick your specialist</h3><p>Browse by department or let Find Care point you to the right team.</p></div>
              </div>
              <div className="step">
                <div className="step__num" />
                <div><h3>Choose a time</h3><p>See live availability and lock a slot that fits your day.</p></div>
              </div>
              <div className="step">
                <div className="step__num" />
                <div><h3>Arrive and be seen</h3><p>Your visit, diagnosis, and bill stay together in your portal.</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-sm">
        <div className="container">
          <div className="cta-band">
            <span className="eyebrow" style={{ color: 'var(--coral-500)', justifyContent: 'center' }}>Ready when you are</span>
            <h2>Your health deserves a head start</h2>
            <p>Join thousands who manage their care with MediCore. Booking takes less than a minute.</p>
            <div className="flex gap-3" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-accent btn-lg">Get started</Link>
              <Link to="/emergency" className="btn btn-ghost btn-lg" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.3)' }}>
                <Icon.Ambulance /> Emergency help
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
