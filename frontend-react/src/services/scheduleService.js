import { httpErrorFrom } from './httpError'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const AUTH_KEY = 'eventify_admin_session'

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

function authHeaders() {
  const session = getAdminSession()

  return {
    'Content-Type': 'application/json',
    ...(session?.token
      ? { Authorization: `Bearer ${session.token}` }
      : {}),
  }
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    // Lempar HttpError (punya .status) tetapi JANGAN pancarkan event sesi
    // berakhir di sini: loginAdmin juga memakai fungsi ini, dan login gagal
    // cukup menampilkan pesan inline di halaman login.
    throw httpErrorFrom(res, data)
  }

  return data
}

// Login admin
export async function loginAdmin(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const data = await handleResponse(res)
  const user = data.user || data

  if (user.role && user.role !== 'admin') {
    throw new Error('Akun ini tidak memiliki akses Admin.')
  }

  const session = {
    token: data.token,
    email: user.email || email,
    nama: user.nama || 'Admin Eventify',
    role: 'admin',
  }

  if (!session.token) {
    throw new Error('Token login tidak ditemukan.')
  }

  setAdminSession(session)
  return session
}

// Mengambil semua jadwal
export async function fetchSchedules() {
  const res = await fetch(`${API_BASE}/schedules`, {
    headers: authHeaders(),
  })

  const data = await handleResponse(res)

  return Array.isArray(data) ? data : data.schedules || []
}

export async function fetchBookings() {
  const res = await fetch(`${API_BASE}/bookings`, {
    headers: authHeaders(),
  })

  const data = await handleResponse(res)
  return Array.isArray(data) ? data : data.bookings || []
}

// Menambahkan jadwal
export async function createSchedule(payload) {
  if (!payload.booking_id) {
    throw new Error('Booking wajib dipilih.')
  }

  const res = await fetch(`${API_BASE}/schedules`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  })

  const data = await handleResponse(res)
  return data.schedule || data
}

// Mengubah jadwal
export async function updateSchedule(id, payload) {
  const res = await fetch(`${API_BASE}/schedules/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  })

  const data = await handleResponse(res)
  return data.schedule || data
}

// Menghapus jadwal
export async function deleteSchedule(id) {
  const res = await fetch(`${API_BASE}/schedules/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })

  return handleResponse(res)
}
