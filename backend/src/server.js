require('dotenv').config()

const pool = require('./config/db')

async function testDatabase() {
  try {
    const result = await pool.query('SELECT NOW()')
    console.log('Database berhasil terhubung!')
    console.log('Waktu server:', result.rows[0].now)
  } catch (error) {
    console.error('Database gagal terhubung:', error.message)
  } finally {
    await pool.end()
  }
}

testDatabase()