import { Link } from 'react-router-dom'
import Icon from '../../components/Icons'
import endpoints from '../../api/endpoints'
import { useApi, Loading } from '../../api/useApi'
import { departments as mockDepts } from '../../data/mock'

function DeptIcon({ name, ...p }) { const C = Icon[name] || Icon.Cross; return <C {...p} /> }

export default function Departments() {
  const { data: departments, loading } = useApi(() => endpoints.departments(), [], mockDepts)
  if (loading) return <div className="section"><div className="container"><Loading label="Loading departments…" /></div></div>
  return (
    <div className="section">
      <div className="container">
        <div className="sec-head">
          <span className="eyebrow">Specialties</span>
          <h2>Our departments</h2>
          <p className="lead">Comprehensive care across eight specialties, each with senior consultants,
            dedicated nursing, and in-house diagnostics.</p>
        </div>
        <div className="grid g-3">
          {departments.map((d) => (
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
      </div>
    </div>
  )
}
