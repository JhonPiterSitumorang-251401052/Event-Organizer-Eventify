'use strict'

const {
  HttpError,
  ERROR_CATALOG,
  DEFAULT_MESSAGES,
  CODE_SLUGS,
} = require('../utils/httpErrors')
const { renderErrorPage } = require('../utils/errorPage')

/** Pesan generik untuk semua kegagalan 5xx yang tidak dikenal. */
const GENERIC_500 =
  'Terjadi kesalahan pada server internal. Silakan coba lagi nanti.'

/** Pemetaan kode error PostgreSQL -> respons HTTP. */
const PG_ERRORS = {
  23505: { status: 409, message: 'Data sudah ada — konflik dengan data yang tersimpan.' },
  23503: { status: 409, message: 'Data masih berhubungan dengan data lain.' },
  23502: { status: 400, message: 'Ada kolom wajib yang belum diisi.' },
  '22P02': { status: 400, message: 'Format data tidak valid.' },
  '22001': { status: 400, message: 'Nilai data terlalu panjang untuk kolom tersebut.' },
  '57014': { status: 504, message: 'Permintaan ke database melebihi batas waktu.' },
}

/** Kode error koneksi (Node/pg) yang berarti layanan data sedang tidak tersedia. */
const CONNECTION_CODES = new Set([
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ENOTFOUND',
  'ECONNRESET',
  '57P01',
  '57P02',
  '57P03',
  '08001',
  '08003',
  '08006',
])

/**
 * Bentuk normal respons error.
 * @param {number} status
 * @param {string} message
 * @param {object} [extra]
 */
function base(status, message, extra = {}) {
  return {
    status,
    code: CODE_SLUGS[status] || 'ERROR',
    message,
    details: undefined,
    retryAfter: undefined,
    expose: status < 500,
    ...extra,
  }
}

/**
 * Ubah error apa pun (HttpError, body-parser, multer, pg, Node, dsb.)
 * menjadi bentuk aman yang seragam. Pesan yang dikembalikan di sini
 * SELALU aman untuk dikirim ke klien.
 */
function normalizeError(err) {
  // 1. Error HTTP yang memang kita buat sendiri.
  if (err instanceof HttpError) {
    return {
      status: err.status,
      code: err.code,
      message: err.message,
      details: err.details,
      retryAfter: err.retryAfter,
      expose: err.expose,
    }
  }

  // 2. body-parser / express.json().
  if (err && err.type) {
    switch (err.type) {
      case 'entity.parse.failed':
        return base(400, 'Format JSON tidak valid.')
      case 'entity.too.large':
        return base(413, 'Ukuran permintaan terlalu besar.')
      case 'encoding.unsupported':
        return base(415, 'Encoding permintaan tidak didukung.')
      case 'request.aborted':
        return base(400, 'Permintaan dibatalkan oleh klien.')
      case 'request.size.invalid':
        return base(400, 'Ukuran permintaan tidak sesuai.')
      case 'entity.verify.failed':
        return base(403, 'Verifikasi permintaan gagal.')
      default:
        break
    }
  }

  // 3. multer (unggahan file).
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return base(413, 'Ukuran file melebihi batas 5 MB.')
  }
  if (err && err.code === 'LIMIT_UNEXPECTED_FILE') {
    return base(400, 'Field unggahan file tidak sesuai.')
  }
  if (err && typeof err.code === 'string' && err.code.startsWith('LIMIT_')) {
    return base(400, 'Unggahan file tidak valid.')
  }
  if (err instanceof Error && /^Hanya file gambar/.test(err.message)) {
    return base(415, err.message)
  }

  // 4. Error PostgreSQL.
  if (err && err.code && PG_ERRORS[err.code]) {
    const mapped = PG_ERRORS[err.code]
    return base(mapped.status, mapped.message, { expose: false })
  }

  // 5. Database tidak bisa dihubungi -> 503 + Retry-After.
  if (err && CONNECTION_CODES.has(err.code)) {
    return base(503, 'Layanan data sementara tidak tersedia. Silakan coba lagi.', {
      retryAfter: 30,
      expose: false,
    })
  }

  // 6. Disk penuh saat menyimpan unggahan.
  if (err && err.code === 'ENOSPC') {
    return base(507, 'Penyimpanan server tidak mencukupi.', { expose: false })
  }

  // 7. Error lain yang membawa status HTTP eksplisit (mis. dari library).
  const status = Number(err && (err.status || err.statusCode))
  if (Number.isInteger(status) && status >= 400 && status <= 599) {
    const expose = err.expose !== undefined ? err.expose : status < 500
    const message =
      status < 500
        ? err.message || DEFAULT_MESSAGES[status] || ERROR_CATALOG[status]?.description
        : GENERIC_500
    return {
      status,
      code: CODE_SLUGS[status] || 'ERROR',
      message,
      details: err.details,
      retryAfter: undefined,
      expose,
    }
  }

  // 8. Fallback: jangan pernah bocorkan isi error asli.
  return base(500, GENERIC_500, { code: 'INTERNAL_SERVER_ERROR', expose: false })
}

/** 404 terpusat untuk endpoint yang tidak terdaftar. */
function notFoundHandler(req, res, next) {
  next(new HttpError(404, `Endpoint ${req.method} ${req.path} tidak ditemukan.`))
}

/**
 * Handler error terpusat. Wajib didaftarkan paling akhir.
 *
 * Keamanan: untuk status >= 500 pesan asli error dan stack TIDAK pernah
 * dikirim ke klien; hanya dicatat di log server.
 */
function errorHandler(err, req, res, next) {
  // Jika header sudah terkirim, serahkan ke handler bawaan Express.
  if (res.headersSent) return next(err)

  const info = normalizeError(err)
  const { status, code, expose, details, retryAfter } = info
  const message =
    info.message || DEFAULT_MESSAGES[status] || GENERIC_500

  // Log lengkap di sisi server (tidak pernah dikirim ke klien).
  if (status >= 500) {
    console.error('[ERROR]', req.method, req.originalUrl, err)
  }

  if (retryAfter) res.set('Retry-After', String(retryAfter))

  // Negosiasi konten: JSON (default) atau halaman HTML.
  const type = req.accepts(['json', 'html']) || 'json'

  if (type === 'html') {
    const entry = ERROR_CATALOG[status] || ERROR_CATALOG[500]
    const isServer = status >= 500
    const html = renderErrorPage({
      status,
      title: entry.title,
      description: isServer
        ? 'Terjadi kesalahan pada server. Silakan coba lagi beberapa saat lagi.'
        : entry.description,
      // Detail hanya untuk 4xx yang memang aman ditampilkan.
      detail: isServer || !expose ? undefined : `${req.method} ${req.originalUrl}`,
      category: entry.category,
    })
    return res.status(status).type('html').send(html)
  }

  const body = { status, code, message }
  if (expose && details) body.details = details
  if (retryAfter) body.retryAfter = retryAfter

  return res.status(status).json(body)
}

/**
 * Factory middleware 405: menulis header Allow lalu meneruskan HttpError
 * ke handler terpusat (JSON/HTML mengikuti negosiasi yang sama).
 */
function methodNotAllowed(allow) {
  const list = Array.isArray(allow) ? allow.join(', ') : String(allow || '')

  return function methodNotAllowedMiddleware(req, res, next) {
    res.set('Allow', list)
    next(
      new HttpError(
        405,
        `Metode ${req.method} tidak diizinkan untuk endpoint ini.`,
        { details: { allow: list } }
      )
    )
  }
}

module.exports = {
  notFoundHandler,
  errorHandler,
  methodNotAllowed,
  normalizeError,
}
