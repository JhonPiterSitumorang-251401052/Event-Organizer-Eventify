const path = require('path')
const fs = require('fs')
const express = require('express')
const multer = require('multer')
const pool = require('../config/db')
const { requireAdmin } = require('../middleware/auth')

const router = express.Router()

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
    cb(null, `portfolio-${Date.now()}-${base || 'foto'}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
    const ext = path.extname(file.originalname).toLowerCase()
    if (!allowed.includes(ext) || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Hanya file gambar (jpg, png, webp, gif) yang diizinkan.'))
    }
    cb(null, true)
  },
})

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

/** Ubah baris portfolio (PostgreSQL) menjadi bentuk yang dipakai frontend. */
function toClient(row) {
  return {
    id: row.id,
    judul: row.judul,
    kategori: row.kategori,
    tanggal: toIsoDate(row.tanggal_event),
    lokasi: row.lokasi || '',
    tamu: Number(row.jumlah_tamu || 0),
    paket: row.nama_paket || '-',
    deskripsi: row.deskripsi || '',
    gambar: normaliseImage(row.cover_image),
    tampil: row.tampil !== false,
  }
}

/** `./assets/images/x.jpg` -> `/assets/images/x.jpg` (path absolut dari root). */
function normaliseImage(value) {
  if (!value) return ''
  return value.replace(/^\.\//, '/')
}

function hapusFile(relatif) {
  if (!relatif || !relatif.startsWith('/uploads/')) return
  const nama = path.basename(relatif)
  const target = path.join(UPLOAD_DIR, nama)
  fs.promises.unlink(target).catch(() => {})
}

/** GET /api/portfolio — daftar portofolio event. */
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM portfolio ORDER BY tanggal_event DESC NULLS LAST, id ASC'
    )
    res.json(result.rows.map(toClient))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

/** POST /api/portfolio — tambah portofolio, opsional unggah gambar (field `cover`). */
router.post('/', requireAdmin, upload.single('cover'), async (req, res) => {
  const body = req.body || {}
  const judul = (body.judul || '').trim()

  if (!judul) {
    return res.status(400).json({ message: 'Judul portofolio wajib diisi.' })
  }

  const coverImage = req.file ? `/uploads/${req.file.filename}` : body.gambar || ''

  try {
    const result = await pool.query(
      `INSERT INTO portfolio
         (judul, kategori, tanggal_event, lokasi, jumlah_tamu, nama_paket,
          deskripsi, cover_image, tampil)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        judul,
        body.kategori || 'Lainnya',
        body.tanggal || null,
        body.lokasi || '',
        Number(body.tamu || 0),
        body.paket || '-',
        body.deskripsi || '',
        coverImage,
        body.tampil !== 'false' && body.tampil !== false,
      ]
    )

    res.status(201).json({ portfolio: toClient(result.rows[0]) })
  } catch (err) {
    if (req.file) hapusFile(`/uploads/${req.file.filename}`)
    res.status(500).json({ message: err.message })
  }
})

/** PATCH /api/portfolio/:id — ubah portofolio, opsional ganti gambar. */
router.patch('/:id', requireAdmin, upload.single('cover'), async (req, res) => {
  const body = req.body || {}

  const kandidat = {
    judul: body.judul,
    kategori: body.kategori,
    tanggal_event: body.tanggal,
    lokasi: body.lokasi,
    jumlah_tamu: body.tamu,
    nama_paket: body.paket,
    deskripsi: body.deskripsi,
    tampil: body.tampil,
  }

  const set = []
  const values = []
  let i = 1

  for (const [kolom, nilai] of Object.entries(kandidat)) {
    if (nilai === undefined) continue
    set.push(`${kolom} = $${i++}`)
    if (kolom === 'tampil') {
      values.push(nilai !== 'false' && nilai !== false)
    } else if (kolom === 'jumlah_tamu') {
      values.push(Number(nilai || 0))
    } else if (kolom === 'tanggal_event') {
      values.push(nilai || null)
    } else {
      values.push(nilai)
    }
  }

  if (req.file) {
    set.push(`cover_image = $${i++}`)
    values.push(`/uploads/${req.file.filename}`)
  } else if (body.gambar !== undefined) {
    set.push(`cover_image = $${i++}`)
    values.push(body.gambar)
  }

  if (set.length === 0) {
    return res.status(400).json({ message: 'Tidak ada field yang diubah.' })
  }

  values.push(req.params.id)

  try {
    const lama = await pool.query('SELECT cover_image FROM portfolio WHERE id = $1', [
      req.params.id,
    ])

    const result = await pool.query(
      `UPDATE portfolio
          SET ${set.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${i}
        RETURNING *`,
      values
    )

    if (result.rowCount === 0) {
      if (req.file) hapusFile(`/uploads/${req.file.filename}`)
      return res.status(404).json({ message: 'Portofolio tidak ditemukan.' })
    }

    const barisLama = lama.rows[0]
    if (req.file && barisLama?.cover_image) hapusFile(barisLama.cover_image)

    res.json({ portfolio: toClient(result.rows[0]) })
  } catch (err) {
    if (req.file) hapusFile(`/uploads/${req.file.filename}`)
    res.status(500).json({ message: err.message })
  }
})

/** DELETE /api/portfolio/:id — hapus portofolio beserta galerinya. */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const lama = await pool.query(
      'SELECT cover_image FROM portfolio WHERE id = $1',
      [req.params.id]
    )

    const result = await pool.query('DELETE FROM portfolio WHERE id = $1 RETURNING id', [
      req.params.id,
    ])

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Portofolio tidak ditemukan.' })
    }

    const barisLama = lama.rows[0]
    if (barisLama?.cover_image) hapusFile(barisLama.cover_image)

    res.json({ deleted: true, id: Number(req.params.id) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
