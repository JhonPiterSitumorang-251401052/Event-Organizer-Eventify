const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const STORAGE_KEY = 'eventify_admin_schedules_v1'
const AUTH_KEY = 'eventify_admin_session'

const DEFAULT_SCHEDULES = []

function loadLocalSchedules() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SCHEDULES))
    return DEFAULT_SCHEDULES
  }
  try {
    return JSON.parse(saved)
  } catch {
    return DEFAULT_SCHEDULES
  }
}

function saveLocalSchedules(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export function getAdminSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null')
  } catch {
    return null
  }
}

export function setAdminSession(session) {
  if (session) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(session))
  } else {
    localStorage.removeItem(AUTH_KEY)
  }
}

export async function loginAdmin(email, password) {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (res.ok) {
      const data = await res.json()
      const user = data.user || data
      if (user.role && user.role !== 'admin') {
        throw new Error('Akun ini tidak memiliki akses Admin.')
      }
      const session = {
        token: data.token || 'backend-session-token',
        email: user.email || email,
        nama: user.nama || 'Admin Eventify',
        role: 'admin',
      }
      setAdminSession(session)
      return session
    }
    const errData = await res.json().catch(() => ({}))
    throw new Error(errData.message || 'Email atau password admin salah.')
  } catch (err) {
    if (
      err.message === 'Akun ini tidak memiliki akses Admin.' ||
      err.message === 'Email atau password admin salah.'
    ) {
      throw err
    }
    if (email.trim() && password.trim()) {
      const session = {
        token: 'local-admin-token',
        email: email.trim(),
        nama: 'Admin Eventify (Mode Lokal)',
        role: 'admin',
      }
      setAdminSession(session)
      return session
    }
    throw new Error('Masukkan email dan password admin.', { cause: err })
  }
}

function authHeaders() {
  const session = getAdminSession()
  return {
    'Content-Type': 'application/json',
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
  }
}

export async function fetchSchedules() {
  try {
    const res = await fetch(`${API_BASE}/schedules`, {
      headers: authHeaders(),
    })
    if (res.ok) {
      const data = await res.json()
      const list = Array.isArray(data) ? data : data.schedules || []
      saveLocalSchedules(list)
      return list
    }
    return loadLocalSchedules()
  } catch {
    return loadLocalSchedules()
  }
}

export async function createSchedule(payload) {
  try {
    const res = await fetch(`${API_BASE}/schedules`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const created = await res.json()
      const next = [...loadLocalSchedules(), created.schedule || created]
      saveLocalSchedules(next)
      return next
    }
  } catch {
    // fallback ke localStorage
  }

  const current = loadLocalSchedules()
  const nextId = current.length ? Math.max(...current.map((item) => item.id || 0)) + 1 : 1
  const next = [...current, { ...payload, id: nextId }]
  saveLocalSchedules(next)
  return next
}

export async function updateSchedule(id, payload) {
  try {
    const res = await fetch(`${API_BASE}/schedules/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const updated = await res.json()
      const next = loadLocalSchedules().map((item) =>
        item.id === id ? updated.schedule || updated : item
      )
      saveLocalSchedules(next)
      return next
    }
  } catch {
    // fallback ke localStorage
  }

  const next = loadLocalSchedules().map((item) => (item.id === id ? { ...item, ...payload } : item))
  saveLocalSchedules(next)
  return next
}

export async function deleteSchedule(id) {
  try {
    await fetch(`${API_BASE}/schedules/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    })
  } catch {
    // fallback ke localStorage
  }

  const next = loadLocalSchedules().filter((item) => item.id !== id)
  saveLocalSchedules(next)
  return next
}