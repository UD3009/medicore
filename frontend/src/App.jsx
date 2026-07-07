import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ToastProvider } from './components/Toast'
import { Protected } from './auth/guards'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/public/Home'
import Departments from './pages/public/Departments'
import DoctorsPage from './pages/public/Doctors'
import FindCare from './pages/public/FindCare'
import Emergency from './pages/public/Emergency'
import About from './pages/public/About'
import Contact from './pages/public/Contact'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import PatientPortal from './pages/patient/PatientPortal'
import DoctorPortal from './pages/doctor/DoctorPortal'
import AdminPortal from './pages/admin/AdminPortal'

// Public pages share the navbar + footer chrome
function PublicLayout() {
  return (
    <>
      <Navbar />
      <main><Outlet /></main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/doctors" element={<DoctorsPage />} />
              <Route path="/find-care" element={<FindCare />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
            </Route>

            {/* Auth (no chrome) */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Portals (protected, role-scoped) */}
            <Route path="/patient/*" element={<Protected roles={['patient']}><PatientPortal /></Protected>} />
            <Route path="/doctor/*" element={<Protected roles={['doctor']}><DoctorPortal /></Protected>} />
            <Route path="/admin/*" element={<Protected roles={['admin']}><AdminPortal /></Protected>} />

            {/* Fallback */}
            <Route path="*" element={<Home />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
