import { useState, useEffect } from 'react'

// Small fetch hook: runs an endpoint fn, returns { data, loading, error, reload }.
// Optional fallback keeps the UI populated if the API is unreachable (e.g. static preview).
export function useApi(fn, deps = [], fallback = undefined) {
  const [data, setData] = useState(fallback)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)
    Promise.resolve(fn())
      .then((d) => { if (alive) { setData(d); setLoading(false) } })
      .catch((e) => {
        if (!alive) return
        setError(e)
        setLoading(false)
        if (fallback !== undefined) setData(fallback)
      })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])

  return { data, loading, error, reload: () => setNonce((n) => n + 1) }
}

// Simple inline spinner/skeleton block
export function Loading({ label = 'Loading…' }) {
  return (
    <div className="empty" style={{ padding: 'var(--sp-7)' }}>
      <div className="spinner" />
      <p className="muted mt-4">{label}</p>
    </div>
  )
}
