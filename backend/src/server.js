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

    app.listen(PORT, () => {
      console.log(`Server backend aktif di http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Database gagal terhubung:', error.message)
  }
}

startServer()