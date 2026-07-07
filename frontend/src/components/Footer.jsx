import { Link } from 'react-router-dom'
import Icon from './Icons'
import { Logo } from './Navbar'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Logo light />
          <p>Compassionate, connected care. One place for appointments, records, and billing — built around you.</p>
          <div className="footer__contact">
            <span><Icon.Phone /> +91 22 4000 1234</span>
            <span><Icon.Pin /> 12 Marine Drive, Mumbai 400020</span>
          </div>
        </div>
        <div className="footer__cols">
          <div>
            <h4>Care</h4>
            <Link to="/departments">Departments</Link>
            <Link to="/doctors">Find a Doctor</Link>
            <Link to="/find-care">Find Care</Link>
            <Link to="/emergency">Emergency</Link>
          </div>
          <div>
            <h4>Patients</h4>
            <Link to="/login">Sign in</Link>
            <Link to="/register">Create account</Link>
            <Link to="/patient">My appointments</Link>
            <Link to="/patient/bills">My bills</Link>
          </div>
          <div>
            <h4>Hospital</h4>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/about">Careers</Link>
            <Link to="/about">Insurance</Link>
          </div>
        </div>
      </div>
      <div className="container footer__base">
        <span>© 2026 MediCore Hospital Network. A student project for Web-Dev LS.</span>
        <span className="footer__pill"><Icon.Shield /> Data handled with care</span>
      </div>
    </footer>
  )
}
