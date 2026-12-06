require('dotenv').config()

const bcrypt = require('bcryptjs')
const pool = require('../config/db')

async function createAdmin() {
  const nama = 'Admin Eventify'
  const email = 'admin@eventify.com'
  const password = 'AdminEventify123'

  try {
    const cekAdmin = await pool.query(
      'SELECT id FROM admin WHERE LOWER(email) = LOWER($1)',
      [email]
    )

    if (cekAdmin.rows.length > 0) {
      console.log('Akun admin sudah tersedia.')
      return
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await pool.query(
      `INSERT INTO admin (nama, email, password)
       VALUES ($1, $2, $3)`,
      [nama, email, hashedPassword]
    )

    console.log('Admin berhasil dibuat!')
    console.log('Email:', email)
    console.log('Password:', password)
  } catch (error) {
    console.error('Gagal membuat admin:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

createAdmin()