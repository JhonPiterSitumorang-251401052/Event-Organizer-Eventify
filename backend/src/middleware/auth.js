const jwt = require('jsonwebtoken')
const { HttpError } = require('../utils/httpErrors')

/**
 * Middleware autentikasi admin.
 * Membaca header `Authorization: Bearer <token>` lalu memverifikasi JWT
 * yang diterbitkan oleh POST /api/auth/login.
 */
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      message: 'Akses ditolak. Silakan login sebagai admin terlebih dahulu.',
    })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)

    // Token sah secara tanda tangan tetapi bukan milik admin -> 403 lewat
    // handler error terpusat (bukan 401, karena kredensialnya valid).
    if (payload.role !== 'admin') {
      return next(new HttpError(403))
    }

    req.admin = payload
    return next()
  } catch (err) {
    return res.status(401).json({
      message: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan login ulang.',
      cause: err.message,
    })
  }
}

module.exports = { requireAdmin }
