const express = require('express')
const pool = require('../config/db')
const { requireAdmin } = require('../middleware/auth')

const router = express.Router()

const SLOT_STATUS = ['booked', 'blocked', 'available']

/** Ubah baris jadwal (PostgreSQL) menjadi bentuk yang dipakai frontend. */
function toClient(row) {
  return {
    id: row.id,
    tanggal: toIsoDate(row.tanggal),
    status: row.slot_status,
    judul_event: row.judul_event || '',
    klien: row.klien || '-',
    paket: row.paket || '-',
    waktu_mulai: row.waktu_mulai || null,
    waktu_selesai: row.waktu_selesai || null,
    lokasi: row.lokasi || '',
    catatan: row.catatan || '',
    booking_id: row.booking_id,
  }
}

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

const SELECT_JADWAL = `
    SELECT j.id, j.booking_id, j.tanggal, j.waktu_mulai, j.waktu_selesai,
           j.lokasi, j.status, j.slot_status, j.judul_event, j.klien,
           j.paket, j.catatan, j.created_at
    FROM jadwal j
`

/** GET /api/schedules — seluruh slot jadwal untuk kalender admin. */
router.get('/', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`${SELECT_JADWAL} ORDER BY j.tanggal ASC, j.id ASC`)
    res.json(result.rows.map(toClient))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

/** GET /api/schedules?tanggal=2026-12-05 — slot pada tanggal tertentu. */
router.get('/date/:tanggal', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `${SELECT_JADWAL} WHERE j.tanggal = $1 ORDER BY j.id ASC`,
      [req.params.tanggal]
    )
    res.json(result.rows.map(toClient))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

function validasi(body) {
  if (!body?.tanggal) return 'Tanggal wajib diisi.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.tanggal)) return 'Format tanggal harus YYYY-MM-DD.'
  if (body.status && !SLOT_STATUS.includes(body.status)) {
    return `Status harus salah satu dari: ${SLOT_STATUS.join(', ')}.`
  }
  return null
}

/** POST /api/schedules — tambah slot jadwal baru. */
router.post('/', requireAdmin, async (req, res) => {
  const pesan = validasi(req.body)
  if (pesan) return res.status(400).json({ message: pesan })

  const {
    tanggal,
    status = 'booked',
    judul_event = 'Jadwal Event',
    klien = '-',
    paket = '-',
    catatan = '',
    waktu_mulai = null,
    waktu_selesai = null,
    lokasi = '',
  } = req.body

  try {
    const result = await pool.query(
      `INSERT INTO jadwal
         (tanggal, slot_status, judul_event, klien, paket, catatan,
          waktu_mulai, waktu_selesai, lokasi)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        tanggal,
        status,
        judul_event,
        klien,
        paket,
        catatan,
        waktu_mulai,
        waktu_selesai,
        lokasi,
      ]
    )
    res.status(201).json({ schedule: toClient(result.rows[0]) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

/** PATCH /api/schedules/:id — ubah status/keterangan sebuah slot. */
router.patch('/:id', requireAdmin, async (req, res) => {
  const pesan = validasi(req.body)
  if (pesan) return res.status(400).json({ message: pesan })

  const fields = [
    ['tanggal', 'tanggal'],
    ['status', 'slot_status'],
    ['judul_event', 'judul_event'],
    ['klien', 'klien'],
    ['paket', 'paket'],
    ['catatan', 'catatan'],
    ['waktu_mulai', 'waktu_mulai'],
    ['waktu_selesai', 'waktu_selesai'],
    ['lokasi', 'lokasi'],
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
    return res.status(400).json({ message: 'Tidak ada field yang diubah.' })
  }

  values.push(req.params.id)

  try {
    const result = await pool.query(
      `UPDATE jadwal SET ${set.join(', ')} WHERE id = $${i} RETURNING *`,
      values
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan.' })
    }

    res.json({ schedule: toClient(result.rows[0]) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

/** DELETE /api/schedules/:id — hapus slot jadwal. */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM jadwal WHERE id = $1 RETURNING id', [
      req.params.id,
    ])

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan.' })
    }

    res.json({ deleted: true, id: Number(req.params.id) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
