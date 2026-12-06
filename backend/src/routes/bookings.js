const express = require('express')
const pool = require('../config/db')
const { requireAdmin } = require('../middleware/auth')

const router = express.Router()

/** Ubah tanggal PostgreSQL menjadi string YYYY-MM-DD. */
function toIsoDate(value) {
  if (!value) return ''
  if (value instanceof Date) {
    const y = value.getFullYear()
    const m = String(value.getMonth() + 1).padStart(2, '0')
    const d = String(value.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  return String(value).slice(0, 10)
}

/**
 * GET /api/bookings — daftar booking beserta nama pelanggan, paket, dan
 * status pembayarannya. Dipakai halaman Dashboard admin.
 */
router.get('/', requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.id, b.kode_booking, b.nama_event, b.kategori_event,
              b.tanggal_event, b.lokasi, b.jumlah_tamu, b.total_harga,
              b.jumlah_dibayar, b.sisa_pembayaran, b.metode_pembayaran,
              b.status_pembayaran, b.status_booking,
              p.nama AS pelanggan, p.no_telepon,
              pk.nama_paket, pk.harga AS harga_paket
         FROM booking b
         JOIN pelanggan p ON p.id = b.pelanggan_id
         JOIN paket pk ON pk.id = b.paket_id
        ORDER BY b.tanggal_event ASC, b.id ASC`
    )

    res.json(
      result.rows.map((row) => ({
        id: row.id,
        kode_booking: row.kode_booking,
        nama_event: row.nama_event,
        kategori_event: row.kategori_event,
        tanggal: toIsoDate(row.tanggal_event),
        lokasi: row.lokasi,
        jumlah_tamu: Number(row.jumlah_tamu),
        total_harga: Number(row.total_harga),
        jumlah_dibayar: Number(row.jumlah_dibayar),
        sisa_pembayaran: Number(row.sisa_pembayaran),
        metode_pembayaran: row.metode_pembayaran || '-',
        status_pembayaran: row.status_pembayaran,
        status_booking: row.status_booking,
        pelanggan: row.pelanggan,
        no_telepon: row.no_telepon,
        paket: row.nama_paket,
      }))
    )
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
