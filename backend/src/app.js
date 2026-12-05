const express = require('express')
const cors = require('cors')
const pool = require('./config/db')

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

app.get('/api/schedules', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM jadwal ORDER BY id ASC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = app