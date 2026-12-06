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
    cb(null, `gallery-${Date.now()}-${base || 'foto'}${ext}`)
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

function normaliseImage(value) {
  if (!value) return ''
  return value.replace(/^\.\//, '/')
}

function toClient(row) {
  return {
    id: row.id,
    portfolio_id: row.portfolio_id,
    judul: row.judul || '',
    image_path: normaliseImage(row.image_path),
    caption: row.caption || '',
    urutan: Number(row.urutan || 0),
  }
}

function hapusFile(relatif) {
  if (!relatif || !relatif.startsWith('/uploads/')) return
  const target = path.join(UPLOAD_DIR, path.basename(relatif))
  fs.promises.unlink(target).catch(() => {})
}

/** GET /api/gallery — seluruh foto galeri beserta judul portofolionya. */
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT g.*, p.judul
         FROM gallery g
         LEFT JOIN portfolio p ON p.id = g.portfolio_id
        ORDER BY g.urutan ASC, g.id ASC`
    )
    res.json(result.rows.map(toClient))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

/** POST /api/gallery — tambah foto galeri (field `foto`, opsional portfolio_id). */
router.post('/', requireAdmin, upload.single('foto'), async (req, res) => {
  const body = req.body || {}

  if (!req.file && !body.image_path) {
    return res.status(400).json({ message: 'Foto wajib diunggah.' })
  }

  const image = req.file ? `/uploads/${req.file.filename}` : body.image_path
  const portfolioId = body.portfolio_id ? Number(body.portfolio_id) : null

  if (portfolioId !== null) {
    const ada = await pool.query('SELECT id FROM portfolio WHERE id = $1', [portfolioId])
    if (ada.rowCount === 0) {
      if (req.file) hapusFile(image)
      return res.status(400).json({ message: 'Portofolio tujuan tidak ditemukan.' })
    }
  }

  try {
    const result = await pool.query(
      `INSERT INTO gallery (portfolio_id, image_path, caption, urutan)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [portfolioId, image, body.caption || '', Number(body.urutan || 0)]
    )
    res.status(201).json({ gallery: toClient(result.rows[0]) })
  } catch (err) {
    if (req.file) hapusFile(image)
    res.status(500).json({ message: err.message })
  }
})

/** PATCH /api/gallery/:id — ubah caption / urutan / foto. */
router.patch('/:id', requireAdmin, upload.single('foto'), async (req, res) => {
  const body = req.body || {}
  const set = []
  const values = []
  let i = 1

  if (body.caption !== undefined) {
    set.push(`caption = $${i++}`)
    values.push(body.caption)
  }
  if (body.urutan !== undefined) {
    set.push(`urutan = $${i++}`)
    values.push(Number(body.urutan || 0))
  }
  if (body.portfolio_id !== undefined) {
    set.push(`portfolio_id = $${i++}`)
    values.push(body.portfolio_id ? Number(body.portfolio_id) : null)
  }
  if (req.file) {
    set.push(`image_path = $${i++}`)
    values.push(`/uploads/${req.file.filename}`)
  }

  if (set.length === 0) {
    return res.status(400).json({ message: 'Tidak ada field yang diubah.' })
  }

  values.push(req.params.id)

  try {
    const lama = await pool.query('SELECT image_path FROM gallery WHERE id = $1', [
      req.params.id,
    ])

    const result = await pool.query(
      `UPDATE gallery SET ${set.join(', ')} WHERE id = $${i} RETURNING *`,
      values
    )

    if (result.rowCount === 0) {
      if (req.file) hapusFile(`/uploads/${req.file.filename}`)
      return res.status(404).json({ message: 'Foto galeri tidak ditemukan.' })
    }

    if (req.file && lama.rows[0]?.image_path) hapusFile(lama.rows[0].image_path)

    res.json({ gallery: toClient(result.rows[0]) })
  } catch (err) {
    if (req.file) hapusFile(`/uploads/${req.file.filename}`)
    res.status(500).json({ message: err.message })
  }
})

/** DELETE /api/gallery/:id — hapus foto galeri. */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const lama = await pool.query('SELECT image_path FROM gallery WHERE id = $1', [
      req.params.id,
    ])

    const result = await pool.query('DELETE FROM gallery WHERE id = $1 RETURNING id', [
      req.params.id,
    ])

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Foto galeri tidak ditemukan.' })
    }

    if (lama.rows[0]?.image_path) hapusFile(lama.rows[0].image_path)

    res.json({ deleted: true, id: Number(req.params.id) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
