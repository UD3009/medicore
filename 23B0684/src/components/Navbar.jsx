import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Icon from './Icons'
import { useAuth } from '../auth/AuthContext'
import { dashboardFor } from '../auth/guards'

export function Logo({ light }) {
  return (
    <Link to="/" className="mc-logo" aria-label="MediCore home">
      <span className="mc-logo__mark" aria-hidden>
        <Icon.Cross />
      </span>
      <span className="mc-logo__text" style={light ? { color: '#fff' } : undefined}>
        Medi<span>Core</span>
      </span>
    </Link>
  )
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/departments', label: 'Departments' },
    { to: '/doctors', label: 'Find a Doctor' },
    { to: '/find-care', label: 'Find Care' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Logo />
        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}
              className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
          <div className="nav__mobile-cta">
            <Link to="/emergency" className="btn btn-emergency btn-sm" onClick={() => setOpen(false)}>
              <Icon.Ambulance /> Emergency
            </Link>
          </div>
        </nav>
        <div className="nav__actions">
          <Link to="/emergency" className="btn btn-emergency btn-sm hide-mobile">
            <Icon.Ambulance /> Emergency
          </Link>
          {user ? (
            <div className="nav__user">
              <Link to={dashboardFor(user.role)} className="btn btn-ghost btn-sm">
                <Icon.Grid /> Dashboard
              </Link>
              <button className="btn btn-primary btn-sm" onClick={() => { logout(); nav('/') }}>
                <Icon.Logout /> Sign out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Sign in</Link>
          )}
          <button className="nav__burger" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  )
}
