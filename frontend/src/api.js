import { useEffect, useState } from 'react'
const BASE = import.meta.env.VITE_API_URL
export const token = {
  get: (k) => sessionStorage.getItem(k),
  set: (d) => Object.entries(d).forEach(([k, v]) => sessionStorage.setItem(k, v)),
  clear: () => sessionStorage.clear(),
}
export async function api(path, { auth, ...opt } = {}, retry = true) {
  const headers = {}
  if (auth) headers.Authorization = `Bearer ${token.get('access')}`
  if (opt.body && !(opt.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    opt.body = JSON.stringify(opt.body)
  }
  const res = await fetch(`${BASE}/api/${path}`, { ...opt, headers })
  if (res.status === 401 && auth && retry) {
    try {
      token.set(await api('auth/token/refresh/', { method: 'POST', body: { refresh: token.get('refresh') } }))
      return api(path, { auth, ...opt }, false)
    } catch { token.clear(); location.assign('/masuk') }
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw Object.assign(new Error('Gagal'), { status: res.status, data })
  return data
}
export function useApi(path, auth) {
  const [s, setS] = useState({ loading: true })
  const [n, setN] = useState(0)
  useEffect(() => {
    let aktif = true
    setS({ loading: true })
    api(path, { auth }).then((data) => aktif && setS({ data }), (error) => aktif && setS({ error }))
    return () => { aktif = false }
  }, [path, auth, n])
  return { ...s, reload: () => setN((x) => x + 1) }
}
