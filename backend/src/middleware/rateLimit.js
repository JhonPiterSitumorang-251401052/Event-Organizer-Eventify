'use strict'

const rateLimit = require('express-rate-limit')
const { ERROR_CATALOG } = require('../utils/httpErrors')
const { renderErrorPage } = require('../utils/errorPage')

/** Sisa detik sampai jendela rate limit direset. */
function retryAfterSeconds(req) {
  const reset = req.rateLimit && req.rateLimit.resetTime
  if (!reset) return 60
  const sisa = new Date(reset).getTime() - Date.now()
  return Math.max(1, Math.ceil(sisa / 1000))
}

/**
 * Handler 429 kustom: tetap mempertahankan `message` (dibaca frontend)
 * dan menegosiasikan JSON/HTML seperti handler error terpusat.
 */
function buatHandler(pesan) {
  return function handler429(req, res) {
    const retryAfter = retryAfterSeconds(req)

    // Library biasanya sudah memasang Retry-After; pasang bila belum ada.
    if (!res.getHeader('Retry-After')) {
      res.set('Retry-After', String(retryAfter))
    }

    const status = 429
    const code = 'TOO_MANY_REQUESTS'
    const type = req.accepts(['json', 'html']) || 'json'

    if (type === 'html') {
      return res
        .status(status)
        .type('html')
        .send(
          renderErrorPage({
            status,
            title: ERROR_CATALOG[429].title,
            description: pesan,
            category: 'client',
          })
        )
    }

    return res.status(status).json({ status, code, message: pesan, retryAfter })
  }
}

/** Limiter khusus login: hanya percobaan gagal yang dihitung. */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT) || 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buatHandler(
    'Terlalu banyak percobaan login. Silakan tunggu beberapa menit lalu coba lagi.'
  ),
})

/** Limiter umum untuk seluruh /api (default longgar). */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.API_RATE_LIMIT) || 500,
  standardHeaders: true,
  legacyHeaders: false,
  handler: buatHandler(
    'Terlalu banyak permintaan. Silakan coba lagi beberapa menit lagi.'
  ),
})

module.exports = { loginLimiter, apiLimiter }
