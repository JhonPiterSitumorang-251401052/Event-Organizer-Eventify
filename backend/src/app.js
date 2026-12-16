const path = require('path')
const express = require('express')
const cors = require('cors')
const pool = require('./config/db')

const { HttpError, badRequest, ERROR_CATALOG } = require('./utils/httpErrors')
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler')
const {
  buildRouteTable,
  rejectUnknownMethod,
} = require('./middleware/methodNotAllowed')
const {
  maxUrlLength,
  expectationGuard,
  contentLengthRequired,
  contentTypeGuard,
  acceptGuard,
  requestTimeout,
} = require('./middleware/requestGuards')
const { loginLimiter, apiLimiter } = require('./middleware/rateLimit')

const authRoutes = require('./routes/auth')
const scheduleRoutes = require('./routes/schedules')
const portfolioRoutes = require('./routes/portfolio')
const galleryRoutes = require('./routes/gallery')
const catalogRoutes = require('./routes/catalog')
const bookingRoutes = require('./routes/bookings')

const app = express()

// Di belakang proxy lokal (satu lapis) supaya req.ip / rate limit membaca
// alamat asli klien dari X-Forwarded-For.
app.set('trust proxy', 1)

app.use(cors())
app.use(express.json())

// Foto yang diunggah admin (portfolio & galeri) disajikan statis.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')))

// Rate limit umum untuk seluruh /api.
app.use('/api', apiLimiter)

// Penjaga permintaan (semua hanya berlaku untuk path /api).
app.use(
  '/api',
  maxUrlLength(2048),
  expectationGuard,
  contentLengthRequired,
  contentTypeGuard,
  acceptGuard,
  requestTimeout()
)

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch (err) {
    // Database tidak terjangkau bukan kesalahan permintaan: 503 + Retry-After.
    console.error('Health check database gagal:', err.message)
    res.set('Retry-After', '30')
    res.status(503).json({
      status: 'error',
      database: 'unavailable',
      message: 'Database tidak tersedia.',
    })
  }
})

// Limiter khusus login (hanya percobaan gagal yang dihitung).
app.use('/api/auth/login', loginLimiter)

app.use('/api/auth', authRoutes)
app.use('/api/schedules', scheduleRoutes)
app.use('/api/portfolio', portfolioRoutes)
app.use('/api/gallery', galleryRoutes)
app.use('/api', catalogRoutes)
app.use('/api/bookings', bookingRoutes)

// Rute debug untuk mendemonstrasikan jalur error. Hanya aktif di luar produksi
// atau bila DEBUG_HTTP_ERRORS=1.
const debugAktif =
  process.env.NODE_ENV !== 'production' || process.env.DEBUG_HTTP_ERRORS === '1'

if (debugAktif) {
  // 500 nyata: error dilempar dari handler dan diproses handler terpusat.
  app.get('/api/_debug/error', (req, res, next) => {
    next(new Error('Simulasi kegagalan server internal.'))
  })

  // Simulasi kode 4xx/5xx apa pun yang ada di katalog.
  app.get('/api/_debug/status/:code', (req, res, next) => {
    const kode = Number.parseInt(req.params.code, 10)
    if (!Number.isInteger(kode) || kode < 400 || !ERROR_CATALOG[kode]) {
      return next(badRequest())
    }
    return next(new HttpError(kode))
  })

  // Tidur sejenak untuk menguji request timeout.
  app.get('/api/_debug/sleep', (req, res) => {
    const ms = Math.min(Number(req.query.ms) || 0, 10000)
    setTimeout(() => {
      // Bisa jadi timeout sudah lebih dulu mengirim 408.
      if (!res.headersSent) res.json({ slept: true, ms })
    }, ms)
  })
}

// 405 untuk metode yang tidak terdaftar, lalu 404, lalu handler terpusat.
app.use(rejectUnknownMethod(buildRouteTable(app)))
app.use(notFoundHandler)
app.use(errorHandler)

module.exports = app
