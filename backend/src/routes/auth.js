const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../config/db')
const { requireAdmin } = require('../middleware/auth')

const router = express.Router()

function buatToken(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, nama: admin.nama, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '12h' }
  )
}

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Berhasil  -> { token, user: { id, nama, email, role } }
 * Gagal     -> 401 { message }
 */
router.post('/login', async (req, res) => {
  const email = (req.body?.email || '').trim().toLowerCase()
  const password = req.body?.password || ''

  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi.' })
  }

  try {
    const result = await pool.query(
      'SELECT id, nama, email, password FROM admin WHERE LOWER(email) = $1',
      [email]
    )

    const admin = result.rows[0]
    if (!admin) {
      return res.status(401).json({ message: 'Email atau password admin salah.' })
    }

    const cocok = await bcrypt.compare(password, admin.password)
    if (!cocok) {
      return res.status(401).json({ message: 'Email atau password admin salah.' })
    }

    return res.json({
      token: buatToken(admin),
      user: {
        id: admin.id,
        nama: admin.nama,
        email: admin.email,
        role: 'admin',
      },
    })
  } catch (err) {
    return res.status(500).json({ message: err.message })
  }
})

/** GET /api/auth/me — profil admin dari token yang masih berlaku. */
router.get('/me', requireAdmin, (req, res) => {
  res.json({ user: req.admin })
})

module.exports = router
