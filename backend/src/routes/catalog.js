const express = require('express')
const pool = require('../config/db')

const router = express.Router()

/**
 * GET /api/packages — daftar paket event (tabel `paket`).
 * `fasilitas` disimpan sebagai jsonb dan dikirim sebagai array string.
 */
router.get('/packages', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nama_paket, harga, kapasitas_tamu, deskripsi, fasilitas, aktif
         FROM paket
        WHERE aktif = TRUE
        ORDER BY harga ASC`
    )

    res.json(
      result.rows.map((row) => ({
        id: row.id,
        name: row.nama_paket,
        price: Number(row.harga),
        capacity: Number(row.kapasitas_tamu),
        tagline: row.deskripsi || '',
        features: Array.isArray(row.fasilitas) ? row.fasilitas : [],
        popular: row.nama_paket === 'Premium',
      }))
    )
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

/**
 * GET /api/services — daftar layanan (tabel `layanan`).
 * Field `kategori` dipakai untuk memisahkan jenis acara dan layanan pendukung.
 */
router.get('/services', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nama_layanan, deskripsi, harga, kategori, aktif
         FROM layanan
        WHERE aktif = TRUE
        ORDER BY id ASC`
    )

    res.json(
      result.rows.map((row) => ({
        id: row.id,
        nama: row.nama_layanan,
        deskripsi: row.deskripsi || '',
        kategori: row.kategori || 'Jenis Acara',
        harga: Number(row.harga || 0),
      }))
    )
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
