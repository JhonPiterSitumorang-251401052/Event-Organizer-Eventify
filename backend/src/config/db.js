const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: {
          rejectUnauthorized: false,
        },
      }
    : {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
      }
)

pool.on('connect', () => {
  console.log('Terhubung ke PostgreSQL Eventify')
})

pool.on('error', (error) => {
  console.error('Kesalahan koneksi PostgreSQL:', error.message)
})

module.exports = pool
