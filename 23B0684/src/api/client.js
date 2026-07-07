import axios from 'axios'

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')

export const api = axios.create({ baseURL, headers: { 'Content-Type': 'application/json' } })

// --- token storage ---
export const tokens = {
  get access() { return sessionStorage.getItem('mc_access') },
  get refresh() { return sessionStorage.getItem('mc_refresh') },
  set({ access, refresh }) {
    if (access) sessionStorage.setItem('mc_access', access)
    if (refresh) sessionStorage.setItem('mc_refresh', refresh)
  },
  clear() { sessionStorage.removeItem('mc_access'); sessionStorage.removeItem('mc_refresh') },
}

// attach bearer token
api.interceptors.request.use((config) => {
  const t = tokens.access
  if (t) config.headers.Authorization = `Bearer ${t}`
  return config
})

// on 401, try one refresh then replay; otherwise bubble up
let refreshing = null
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const { response, config } = error
    if (response?.status === 401 && tokens.refresh && !config._retried) {
      config._retried = true
      try {
        refreshing = refreshing || axios.post(`${baseURL}/auth/refresh/`, { refresh: tokens.refresh })
        const { data } = await refreshing
        refreshing = null
        tokens.set({ access: data.access })
        config.headers.Authorization = `Bearer ${data.access}`
        return api(config)
      } catch (e) {
        refreshing = null
        tokens.clear()
      }
    }
    return Promise.reject(error)
  }
)

export default api
