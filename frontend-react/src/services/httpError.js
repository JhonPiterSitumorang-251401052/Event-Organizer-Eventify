/**
 * Tipe error HTTP bersama untuk seluruh frontend Eventify.
 *
 * `HttpError` membawa status code (yang dulu hilang karena hanya dilempar
 * sebagai `Error` biasa), sehingga UI bisa membedakan 401, 403, 404, 429, 5xx,
 * dan seterusnya.
 */

/** Event global yang dipancarkan saat backend menolak token (401). */
export const UNAUTHORIZED_EVENT = 'eventify:session-expired'

export class HttpError extends Error {
  /**
   * @param {object} params
   * @param {number} params.status kode status HTTP
   * @param {string} params.code slug singkat, mis. 'UNAUTHORIZED'
   * @param {string} params.message pesan yang aman ditampilkan ke pengguna
   * @param {any} [params.details] detail tambahan dari server (opsional)
   * @param {number|null} [params.retryAfter] detik dari header Retry-After
   */
  constructor({ status, code, message, details, retryAfter }) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
    this.details = details
    this.retryAfter = retryAfter ?? null
  }
}

/**
 * Bangun HttpError dari Response fetch + payload JSON yang sudah diparse.
 * @param {Response} res respons fetch (boleh minimal punya status & headers)
 * @param {any} payload body JSON hasil `res.json()` (boleh null)
 * @returns {HttpError}
 */
export function httpErrorFrom(res, payload) {
  const status = res?.status ?? 0
  const body = payload || {}

  const code = body.code || `HTTP_${status}`
  const message =
    body.message || body.error || `Request gagal (${status})`

  // Header Retry-After bisa berupa jumlah detik atau tanggal HTTP.
  // Di sini hanya bentuk detik yang diambil; selain itu dianggap null.
  let retryAfter = null
  const header = res?.headers?.get?.('Retry-After')
  if (header) {
    const seconds = Number.parseInt(header, 10)
    if (!Number.isNaN(seconds)) retryAfter = seconds
  }

  return new HttpError({
    status,
    code,
    message,
    details: body.details,
    retryAfter,
  })
}
