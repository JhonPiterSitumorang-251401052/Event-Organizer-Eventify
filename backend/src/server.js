// require('dotenv').config()

// const pool = require('./config/db')

// async function testDatabase() {
//   try {
//     const result = await pool.query('SELECT NOW()')
//     console.log('Database berhasil terhubung!')
//     console.log('Waktu server:', result.rows[0].now)
//   } catch (error) {
//     console.error('Database gagal terhubung:', error.message)
//   } finally {
//     await pool.end()
//   }
// }

// testDatabase()

require('dotenv').config()
const pool = require('./config/db')
const app = require('./app')

const PORT = process.env.PORT || 5000

async function startServer() {
  try {
    const result = await pool.query('SELECT NOW()')
    console.log('Database berhasil terhubung!')
    console.log('Waktu server:', result.rows[0].now)
  } catch (error) {
    // Server TETAP dijalankan walau database mati: endpoint yang membutuhkan
    // database akan membalas 503 lewat handler error terpusat, sedangkan
    // endpoint statis / halaman error tetap bisa dilayani.
    console.error('PERINGATAN: database gagal terhubung:', error.message)
    console.error(
      'Server tetap dijalankan; permintaan yang membutuhkan database akan mendapat 503.'
    )
  }

  app.listen(PORT, () => {
    console.log(`Server backend aktif di http://localhost:${PORT}`)
  })
}

// Promise yang ditolak tanpa penangan: cukup dicatat karena server masih
// bisa melayani permintaan lain.
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason)
})

// uncaughtException berarti state proses tidak lagi bisa dipercaya, jadi
// dicatat lalu proses dihentikan agar tidak berjalan dalam kondisi rusak.
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error)
  process.exit(1)
})

startServer()
