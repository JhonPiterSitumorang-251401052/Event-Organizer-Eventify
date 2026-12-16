/**
 * Klien API tunggal untuk seluruh frontend React Eventify.
 *
 * Semua request ke backend Express (http://localhost:5000/api) lewat fungsi di
 * file ini supaya base URL, header auth, dan penanganan error seragam.
 * Nilai base URL bisa dioverride lewat environment variable VITE_API_URL.
 */

import { httpErrorFrom, UNAUTHORIZED_EVENT } from './httpError'

export const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

/** Origin backend (tanpa `/api`), dipakai untuk membuka file unggahan `/uploads/...`. */
export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '')

const AUTH_KEY = 'eventify_admin_session'

/** Ambil token admin dari localStorage (hasil login). */
export function getStoredToken() {
  try {
    const session = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null')
    return session?.token || null
  } catch {
    return null
  }
}

/** Header JSON + bearer token (bila admin sudah login). */
export function authHeaders(extra = {}) {
  const token = getStoredToken()

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

/**
 * Request dasar ke backend.
 * @param {string} path mis. '/schedules' (diawali '/')
 * @param {object} options opsi fetch (method, body, headers)
 * @returns {Promise<any>} payload JSON dari server
 * @throws {Error} bila server merespons bukan 2xx
 */
export async function apiFetch(path, options = {}) {
  const { body, headers = {}, ...rest } = options
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  const finalHeaders = { ...headers }

  // FormData tidak boleh diberi Content-Type manual supaya batas (boundary)
  // boundary-nya diisi oleh browser.
  if (!isFormData && !('Content-Type' in finalHeaders)) {
    finalHeaders['Content-Type'] = 'application/json'
  }

  const token = getStoredToken()
  if (token) finalHeaders.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: isFormData
      ? body
      : body !== undefined && body !== null
        ? JSON.stringify(body)
        : undefined,
  })

  const payload = await res.json().catch(() => null)

  if (!res.ok) {
    // 401 selain dari endpoint login = token tidak valid / kedaluwarsa.
    // Pancarkan event global supaya App bisa menampilkan halaman 401 terpusat.
    if (res.status === 401 && !path.startsWith('/auth/login')) {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    }
    throw httpErrorFrom(res, payload)
  }

  return payload
}

/** Normalisasi respons server: kadang dibungkus { data: [...] }, kadang langsung array. */
function toList(payload, key) {
  if (Array.isArray(payload)) return payload
  if (payload && Array.isArray(payload[key])) return payload[key]
  if (payload && Array.isArray(payload.data)) return payload.data
  return []
}

/* ==========================================================================
 * AUTH
 * ========================================================================== */

export function loginRequest(email, password) {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

/* ==========================================================================
 * JADWAL (kalender ketersediaan slot)
 * ========================================================================== */

export async function getSchedules() {
  return toList(await apiFetch('/schedules'), 'schedules')
}

export function createScheduleRequest(payload) {
  return apiFetch('/schedules', { method: 'POST', body: payload })
}

export function updateScheduleRequest(id, payload) {
  return apiFetch(`/schedules/${id}`, { method: 'PATCH', body: payload })
}

export function deleteScheduleRequest(id) {
  return apiFetch(`/schedules/${id}`, { method: 'DELETE' })
}

/* ==========================================================================
 * PORTFOLIO
 * ========================================================================== */

export async function getPortfolios() {
  return toList(await apiFetch('/portfolio'), 'portfolio')
}

export function createPortfolioRequest(payload) {
  return apiFetch('/portfolio', { method: 'POST', body: payload })
}

/** Versi multipart/form-data, dipakai saat admin mengunggah foto baru. */
export function createPortfolioMultipart(formData) {
  return apiFetch('/portfolio', { method: 'POST', body: formData })
}

export function updatePortfolioRequest(id, payload) {
  return apiFetch(`/portfolio/${id}`, { method: 'PATCH', body: payload })
}

export function updatePortfolioMultipart(id, formData) {
  return apiFetch(`/portfolio/${id}`, { method: 'PATCH', body: formData })
}

export function deletePortfolioRequest(id) {
  return apiFetch(`/portfolio/${id}`, { method: 'DELETE' })
}

/* ==========================================================================
 * GALLERY
 * ========================================================================== */

export async function getGallery() {
  return toList(await apiFetch('/gallery'), 'gallery')
}

export function createGalleryRequest(payload) {
  return apiFetch('/gallery', { method: 'POST', body: payload })
}

export function deleteGalleryRequest(id) {
  return apiFetch(`/gallery/${id}`, { method: 'DELETE' })
}

/* ==========================================================================
 * PAKET & LAYANAN
 * ========================================================================== */

export async function getPackages() {
  return toList(await apiFetch('/packages'), 'packages')
}

export async function getServices() {
  return toList(await apiFetch('/services'), 'services')
}

// Mengambil semua layanan untuk halaman admin.
export async function getAdminServices() {
  return toList(
    await apiFetch('/services/admin'),
    'services'
  )
}

// Menambahkan layanan.
export function createService(payload) {
  return apiFetch('/services', {
    method: 'POST',
    body: payload,
  })
}

// Mengubah layanan.
export function updateService(id, payload) {
  return apiFetch(`/services/${id}`, {
    method: 'PATCH',
    body: payload,
  })
}

// Menonaktifkan layanan.
export function deleteServiceRequest(id) {
  return apiFetch(`/services/${id}`, {
    method: 'DELETE',
  })
}

/* ==========================================================================
 * BOOKING & DASHBOARD
 * ========================================================================== */

export async function getBookings() {
  return toList(await apiFetch('/bookings'), 'bookings')
}

export function getHealth() {
  return apiFetch('/health')
}
