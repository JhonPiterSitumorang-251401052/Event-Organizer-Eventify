
const express = require('express')
const pool = require('../config/db')
const { requireAdmin } = require('../middleware/auth')

const router = express.Router()

const SELECT_JADWAL = `
  SELECT
    j.id,
    j.booking_id,
    j.tanggal,
    j.waktu_mulai,
    j.waktu_selesai,
    j.lokasi,
    j.status,
    j.catatan,
    b.nama_event AS judul_event,
    COALESCE(p.nama, '-') AS klien,
    COALESCE(pk.nama_paket, '-') AS paket
  FROM jadwal j
  LEFT JOIN booking b ON j.booking_id = b.id
  LEFT JOIN pelanggan p ON b.pelanggan_id = p.id
  LEFT JOIN paket pk ON b.paket_id = pk.id
`

function toIsoDate(value) {
  if (!value) return null

  if (value instanceof Date) {
    const y = value.getFullYear()
    const m = String(value.getMonth() + 1).padStart(2, '0')
    const d = String(value.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  return String(value).slice(0, 10)
}

function toClient(row) {
  return {
    id: row.id,
    tanggal: toIsoDate(row.tanggal),
    status: row.status,
    judul_event: row.judul_event || 'Jadwal Event',
    klien: row.klien || '-',
    paket: row.paket || '-',
    waktu_mulai: row.waktu_mulai,
    waktu_selesai: row.waktu_selesai,
    lokasi: row.lokasi || '',
    catatan: row.catatan || '',
    booking_id: row.booking_id,
  }
}

// Mengambil semua jadwal
router.get('/', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `${SELECT_JADWAL} ORDER BY j.tanggal ASC, j.id ASC`
    )

    res.json(result.rows.map(toClient))
  } catch (err) {
    console.error('Gagal mengambil jadwal:', err.message)
    res.status(500).json({ message: 'Gagal mengambil data jadwal.' })
  }
})

// Mengambil jadwal berdasarkan tanggal
router.get('/date/:tanggal', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `${SELECT_JADWAL} WHERE j.tanggal = $1 ORDER BY j.id ASC`,
      [req.params.tanggal]
    )

    res.json(result.rows.map(toClient))
  } catch (err) {
    console.error('Gagal mengambil jadwal tanggal:', err.message)
    res.status(500).json({ message: 'Gagal mengambil jadwal.' })
  }
})

// Menambahkan jadwal
router.post('/', requireAdmin, async (req, res) => {
  const {
    booking_id,
    tanggal,
    status = 'Terjadwal',
    catatan = '',
    waktu_mulai = null,
    waktu_selesai = null,
    lokasi = '',
  } = req.body

  if (!tanggal || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    return res.status(400).json({
      message: 'Tanggal wajib diisi dengan format YYYY-MM-DD.',
    })
  }

  if (!['Terjadwal', 'Selesai'].includes(status)) {
    return res.status(400).json({
      message: 'Status harus Terjadwal atau Selesai.',
    })
  }

  if (!booking_id) {
    return res.status(400).json({
      message: 'Booking wajib dipilih.',
    })
  }

  try {
    const result = await pool.query(
      `INSERT INTO jadwal
        (booking_id, tanggal, waktu_mulai, waktu_selesai,
         lokasi, status, catatan)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [
        booking_id,
        tanggal,
        waktu_mulai,
        waktu_selesai,
        lokasi,
        status,
        catatan,
      ]
    )

    const jadwal = await pool.query(
      `${SELECT_JADWAL} WHERE j.id = $1`,
      [result.rows[0].id]
    )

    res.status(201).json({
      schedule: toClient(jadwal.rows[0]),
    })
  } catch (err) {
    console.error('Gagal menambahkan jadwal:', err.message)
    res.status(500).json({ message: 'Gagal menambahkan jadwal.' })
  }
})

// Mengubah jadwal
router.patch('/:id', requireAdmin, async (req, res) => {
  const fields = [
    ['booking_id', 'booking_id'],
    ['tanggal', 'tanggal'],
    ['waktu_mulai', 'waktu_mulai'],
    ['waktu_selesai', 'waktu_selesai'],
    ['lokasi', 'lokasi'],
    ['status', 'status'],
    ['catatan', 'catatan'],
  ]

  const set = []
  const values = []
  let i = 1

  for (const [key, column] of fields) {
    if (req.body[key] !== undefined) {
      set.push(`${column} = $${i++}`)
      values.push(req.body[key])
    }
  }

  if (set.length === 0) {
    return res.status(400).json({
      message: 'Tidak ada data yang diubah.',
    })
  }

  if (
    req.body.status !== undefined &&
    !['Terjadwal', 'Selesai'].includes(req.body.status)
  ) {
    return res.status(400).json({
      message: 'Status harus Terjadwal atau Selesai.',
    })
  }

  if (
    req.body.tanggal !== undefined &&
    !/^\d{4}-\d{2}-\d{2}$/.test(req.body.tanggal)
  ) {
    return res.status(400).json({
      message: 'Format tanggal harus YYYY-MM-DD.',
    })
  }

  values.push(req.params.id)

  try {
    const result = await pool.query(
      `UPDATE jadwal
       SET ${set.join(', ')}
       WHERE id = $${i}
       RETURNING id`,
      values
    )

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Jadwal tidak ditemukan.',
      })
    }

    const jadwal = await pool.query(
      `${SELECT_JADWAL} WHERE j.id = $1`,
      [req.params.id]
    )

    res.json({
      schedule: toClient(jadwal.rows[0]),
    })
  } catch (err) {
    console.error('Gagal mengubah jadwal:', err.message)
    res.status(500).json({ message: 'Gagal mengubah jadwal.' })
  }
})

// Menghapus jadwal
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM jadwal WHERE id = $1 RETURNING id',
      [req.params.id]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: 'Jadwal tidak ditemukan.',
      })
    }

    res.json({
      deleted: true,
      id: Number(req.params.id),
    })
  } catch (err) {
    console.error('Gagal menghapus jadwal:', err.message)
    res.status(500).json({ message: 'Gagal menghapus jadwal.' })
  }
})

module.exports = router
