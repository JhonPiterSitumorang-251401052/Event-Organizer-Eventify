const path = require('path')
const express = require('express')
const cors = require('cors')
const pool = require('./config/db')

const authRoutes = require('./routes/auth')
const scheduleRoutes = require('./routes/schedules')
const portfolioRoutes = require('./routes/portfolio')
const galleryRoutes = require('./routes/gallery')
const catalogRoutes = require('./routes/catalog')
const bookingRoutes = require('./routes/bookings')

const app = express()

app.use(cors())
app.use(express.json())

// Foto yang diunggah admin (portfolio & galeri) disajikan statis.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')))

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/schedules', scheduleRoutes)
app.use('/api/portfolio', portfolioRoutes)
app.use('/api/gallery', galleryRoutes)
app.use('/api', catalogRoutes)
app.use('/api/bookings', bookingRoutes)

// Penanganan error bila router tidak menangkap (mis. file terlalu besar).
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message })
  }
  return next()
})

app.use((req, res) => {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.path} tidak ditemukan.` })
})

module.exports = app
