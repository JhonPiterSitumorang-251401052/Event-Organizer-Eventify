const { requireAdmin } = require('../middleware/auth')
const express = require('express')
const pool = require('../config/db')

const router = express.Router()

// GET /api/packages
// Mengambil daftar paket event.
router.get('/packages', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nama_paket, harga, kapasitas_tamu,
              deskripsi, fasilitas, aktif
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

// GET /api/services
// Mengambil jenis acara dan layanan tambahan.
router.get('/services', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nama_layanan, deskripsi, harga, aktif
       FROM layanan
       WHERE aktif = TRUE
       ORDER BY id ASC`
    )

    res.json(
      result.rows.map((row) => ({
        id: row.id,
        nama: row.nama_layanan,
        deskripsi: row.deskripsi || '',
        kategori: row.id <= 4
          ? 'Jenis Acara'
          : 'Layanan Tambahan',
        harga: Number(row.harga || 0),
      }))
    )
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/services/admin
// Admin melihat semua layanan, termasuk yang nonaktif.
router.get('/services/admin', requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nama_layanan, deskripsi, harga, aktif
       FROM layanan
       ORDER BY id ASC`
    )

    res.json(
      result.rows.map((row) => ({
        id: row.id,
        nama: row.nama_layanan,
        deskripsi: row.deskripsi || '',
        kategori: row.id <= 4
          ? 'Jenis Acara'
          : 'Layanan Tambahan',
        harga: Number(row.harga || 0),
        aktif: row.aktif,
      }))
    )
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/services
// Menambahkan layanan baru.
router.post('/services', requireAdmin, async (req, res) => {
  try {
    const { nama, deskripsi, harga } = req.body

    if (!nama || !nama.trim()) {
      return res.status(400).json({
        message: 'Nama layanan wajib diisi.',
      })
    }

    const price = Number(harga)

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        message: 'Harga layanan tidak valid.',
      })
    }

    const result = await pool.query(
      `INSERT INTO layanan (nama_layanan, deskripsi, harga, aktif)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id, nama_layanan, deskripsi, harga, aktif`,
      [nama.trim(), deskripsi || '', price]
    )

    const row = result.rows[0]

    res.status(201).json({
      id: row.id,
      nama: row.nama_layanan,
      deskripsi: row.deskripsi || '',
      kategori: row.id <= 4 ? 'Jenis Acara' : 'Layanan Tambahan',
      harga: Number(row.harga || 0),
      aktif: row.aktif,
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/services/:id
// Mengubah informasi layanan.
router.patch('/services/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { nama, deskripsi, harga, aktif } = req.body

    const current = await pool.query(
      'SELECT * FROM layanan WHERE id = $1',
      [id]
    )

    if (current.rows.length === 0) {
      return res.status(404).json({
        message: 'Layanan tidak ditemukan.',
      })
    }

    const old = current.rows[0]
    const newName = nama !== undefined ? nama.trim() : old.nama_layanan
    const newDescription =
      deskripsi !== undefined ? deskripsi : old.deskripsi
    const newPrice = harga !== undefined ? Number(harga) : Number(old.harga)
    const newActive = typeof aktif === 'boolean' ? aktif : old.aktif

    if (!newName) {
      return res.status(400).json({
        message: 'Nama layanan wajib diisi.',
      })
    }

    if (!Number.isFinite(newPrice) || newPrice < 0) {
      return res.status(400).json({
        message: 'Harga layanan tidak valid.',
      })
    }

    const result = await pool.query(
      `UPDATE layanan
       SET nama_layanan = $1,
           deskripsi = $2,
           harga = $3,
           aktif = $4
       WHERE id = $5
       RETURNING id, nama_layanan, deskripsi, harga, aktif`,
      [newName, newDescription || '', newPrice, newActive, id]
    )

    const row = result.rows[0]

    res.json({
      id: row.id,
      nama: row.nama_layanan,
      deskripsi: row.deskripsi || '',
      kategori: row.id <= 4 ? 'Jenis Acara' : 'Layanan Tambahan',
      harga: Number(row.harga || 0),
      aktif: row.aktif,
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/services/:id
// Menonaktifkan layanan tanpa menghapus data dari database.
router.delete('/services/:id', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE layanan
       SET aktif = FALSE
       WHERE id = $1
       RETURNING id`,
      [req.params.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Layanan tidak ditemukan.',
      })
    }

    res.json({
      message: 'Layanan berhasil dinonaktifkan.',
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
