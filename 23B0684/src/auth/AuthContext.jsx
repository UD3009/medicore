import { createContext, useContext, useState, useCallback } from 'react'
import endpoints from '../api/endpoints'
import { tokens } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { const s = sessionStorage.getItem('mc_user'); return s ? JSON.parse(s) : null } catch { return null }
  })

  const persist = (u) => {
    setUser(u)
    try { sessionStorage.setItem('mc_user', JSON.stringify(u)) } catch {}
  }

  // roleHint kept in signature for compatibility with the Login page
  const login = useCallback(async (email, password, roleHint) => {
    try {
      const data = await endpoints.login(email, password)
      tokens.set({ access: data.access, refresh: data.refresh })
      persist(data.user)
      return { ok: true, role: data.user.role }
    } catch (e) {
      const msg = e?.response?.data?.detail || "Those details don't match an account. Try the demo credentials shown below."
      return { ok: false, error: msg }
    }
  }, [])

  const register = useCallback(async (form) => {
    try {
      const data = await endpoints.register({
        name: form.name, email: form.email, password: form.password,
        phone: form.phone, dob: form.dob || null, gender: form.gender, blood_group: form.blood,
      })
      tokens.set({ access: data.access, refresh: data.refresh })
      persist(data.user)
      return { ok: true, role: data.user.role }
    } catch (e) {
      const msg = e?.response?.data?.email?.[0] || e?.response?.data?.detail || 'Could not create account. Try a different email.'
      return { ok: false, error: msg }
    }
  }, [])

  const logout = useCallback(() => {
    tokens.clear()
    setUser(null)
    try { sessionStorage.removeItem('mc_user') } catch {}
  }, [])

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
