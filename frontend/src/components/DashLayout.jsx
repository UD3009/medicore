import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Icon from './Icons'
import { useAuth } from '../auth/AuthContext'

export default function DashLayout({ nav: navItems, children, roleLabel }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <div className="dash">
      <aside className={`dash__side ${open ? 'is-open' : ''}`}>
        <div className="dash__brand">
          <Link to="/" className="mc-logo">
            <span className="mc-logo__mark"><Icon.Cross /></span>
            <span className="mc-logo__text">Medi<span>Core</span></span>
          </Link>
        </div>
        <div className="dash__role">{roleLabel}</div>
        <nav className="dash__nav">
          {navItems.map((n) => {
            const C = Icon[n.icon] || Icon.Grid
            return (
              <NavLink key={n.to} to={n.to} end={n.end} onClick={() => setOpen(false)}
                className={({ isActive }) => `dash__link ${isActive ? 'is-active' : ''}`}>
                <C /> <span>{n.label}</span>
              </NavLink>
            )
          })}
        </nav>
        <div className="dash__side-foot">
          <div className="dash__user">
            <div className="dash__avatar">{user?.name?.split(' ').map(w=>w[0]).slice(0,2).join('')}</div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div className="muted" style={{ fontSize: 'var(--step--1)' }}>{user?.email || roleLabel}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm btn-block mt-2" onClick={() => { logout(); navigate('/') }}>
            <Icon.Logout /> Sign out
          </button>
        </div>
      </aside>

      <div className="dash__main">
        <header className="dash__topbar">
          <button className="dash__burger" onClick={() => setOpen(o => !o)} aria-label="Menu"><span/><span/><span/></button>
          <Link to="/" className="dash__home-link"><Icon.Arrow style={{ transform: 'rotate(180deg)' }} /> Back to site</Link>
          <Link to="/emergency" className="btn btn-emergency btn-sm"><Icon.Ambulance /> Emergency</Link>
        </header>
        <main className="dash__content">{children}</main>
      </div>
      {open && <div className="dash__scrim" onClick={() => setOpen(false)} />}
    </div>
  )
}

// Reusable stat card for dashboards
export function StatCard({ icon, label, value, trend, tone = 'teal' }) {
  const C = Icon[icon] || Icon.Chart
  return (
    <div className="stat-card">
      <div className={`stat-card__icon tone-${tone}`}><C /></div>
      <div className="stat-card__value">{value}</div>
      <div className="stat-card__label">{label}</div>
      {trend && <div className="stat-card__trend">{trend}</div>}
    </div>
  )
}

export function PageHead({ title, sub, action }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p className="muted mt-2">{sub}</p>}
      </div>
      {action}
    </div>
  )
}
