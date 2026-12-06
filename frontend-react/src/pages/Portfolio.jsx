import { useEffect, useMemo, useState } from 'react'
import {
  API_ORIGIN,
  createPortfolioMultipart,
  deletePortfolioRequest,
  getPortfolios,
  updatePortfolioMultipart,
} from '../services/api'
import Navbar from '../components/Navbar'
import '../styles/style.css'

const CATEGORIES = ['Semua', 'Wedding', 'Birthday', 'Seminar', 'Corporate']

/** Data tampilan awal, dipakai hanya bila backend belum bisa dihubungi. */
const DEFAULT_PORTFOLIOS = [
  {
    id: 1,
    judul: 'Akad dan Resepsi Andi & Sari',
    kategori: 'Wedding',
    tanggal: '2026-03-14',
    lokasi: 'Grand Hotel Medan',
    tamu: 400,
    paket: 'Exclusive',
    gambar: '/assets/images/wedding-1-dekorasi.jpg',
    deskripsi:
      'Resepsi bertema garden party dengan dekorasi bunga segar dan hiburan live music.',
  },
  {
    id: 2,
    judul: 'Product Launching PT Nusantara',
    kategori: 'Corporate',
    tanggal: '2026-04-22',
    lokasi: 'The Highland Resort Berastagi',
    tamu: 250,
    paket: 'Premium',
    gambar: '/assets/images/corporate-2-launching.jpg',
    deskripsi:
      'Peluncuran produk baru lengkap dengan panggung, LED screen, dan sesi media.',
  },
  {
    id: 3,
    judul: 'Sweet Seventeen Nadia',
    kategori: 'Birthday',
    tanggal: '2026-05-30',
    lokasi: 'Medan Club, Medan Baru',
    tamu: 120,
    paket: 'Basic',
    gambar: '/assets/images/birthday-2-sparkler.jpg',
    deskripsi:
      'Pesta ulang tahun ke-17 bertema pastel dengan photo booth dan dessert table.',
  },
  {
    id: 4,
    judul: 'Seminar Kewirausahaan Muda',
    kategori: 'Seminar',
    tanggal: '2026-06-18',
    lokasi: 'Hotel Polonia Medan',
    tamu: 300,
    paket: 'Premium',
    gambar: '/assets/images/seminar-1-audien.jpg',
    deskripsi:
      'Seminar dengan tiga pembicara, registrasi digital, dan sesi tanya jawab interaktif.',
  },
  {
    id: 5,
    judul: 'Annual Dinner Mitra Sejahtera',
    kategori: 'Corporate',
    tanggal: '2026-09-12',
    lokasi: 'Hotel JW Marriot Medan',
    tamu: 350,
    paket: 'Exclusive',
    gambar: '/assets/images/corporate-1-gathering.jpg',
    deskripsi:
      'Malam apresiasi karyawan dengan dress code formal, hiburan, dan pemberian penghargaan.',
  },
  {
    id: 6,
    judul: 'Pernikahan Rizky & Putri',
    kategori: 'Wedding',
    tanggal: '2026-10-25',
    lokasi: 'Penginapan Tepi Danau Samosir',
    tamu: 200,
    paket: 'Premium',
    gambar: '/assets/images/wedding-2-pringket.jpg',
    deskripsi:
      'Pernikahan adat dengan pelaminan tradisional dan dokumentasi foto serta video.',
  },
]

const EMPTY_FORM = {
  judul: '',
  kategori: 'Wedding',
  tanggal: '',
  lokasi: '',
  tamu: '',
  paket: 'Basic',
  deskripsi: '',
  gambar: '',
}

const coverClass = (category) =>
  `cover-${category.toLowerCase().replace(/\s+/g, '-')}`

/** Gambar unggahan disimpan di backend, gambar bawaan ada di folder public. */
const resolveImage = (value) => {
  if (!value) return ''
  if (value.startsWith('/uploads/')) return `${API_ORIGIN}${value}`
  return value
}

const formatDate = (date) => {
  if (!date) return '-'
  const parsed = new Date(`${date}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function Portfolio({ adminUser, onLogout, onNavigate }) {
  const [category, setCategory] = useState('Semua')
  const [search, setSearch] = useState('')

  const [portfolios, setPortfolios] = useState(DEFAULT_PORTFOLIOS)
  const [online, setOnline] = useState(false)
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let alive = true

    ;(async () => {
      try {
        const data = await getPortfolios()
        if (alive && Array.isArray(data)) {
          setPortfolios(data)
          setOnline(true)
        }
      } catch {
        if (alive) setOnline(false)
      } finally {
        if (alive) setLoading(false)
      }
    })()

    return () => {
      alive = false
    }
  }, [])

  const filteredPortfolios = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return portfolios
      .filter((item) => {
        const matchesCategory = category === 'Semua' || item.kategori === category
        const matchesSearch =
          item.judul.toLowerCase().includes(keyword) ||
          (item.deskripsi || '').toLowerCase().includes(keyword)

        return matchesCategory && matchesSearch
      })
      .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))
  }, [portfolios, category, search])

  const totalGuests = portfolios.reduce((sum, item) => sum + Number(item.tamu || 0), 0)

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFile(null)
    setErrorMsg('')
    setFeedback('')
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({
      judul: item.judul || '',
      kategori: item.kategori || 'Wedding',
      tanggal: item.tanggal || '',
      lokasi: item.lokasi || '',
      tamu: String(item.tamu ?? ''),
      paket: item.paket || 'Basic',
      deskripsi: item.deskripsi || '',
      gambar: item.gambar || '',
    })
    setFile(null)
    setErrorMsg('')
    setFeedback('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFile(null)
    setErrorMsg('')
  }

  const setField = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMsg('')
    setFeedback('')

    if (!form.judul.trim()) {
      setErrorMsg('Judul portofolio wajib diisi.')
      return
    }

    const payload = {
      judul: form.judul.trim(),
      kategori: form.kategori,
      tanggal: form.tanggal,
      lokasi: form.lokasi.trim(),
      tamu: form.tamu || '0',
      paket: form.paket,
      deskripsi: form.deskripsi.trim(),
      gambar: form.gambar,
    }

    setSaving(true)

    try {
      if (online) {
        const data = new FormData()
        Object.entries(payload).forEach(([key, value]) => data.append(key, value))
        if (file) data.append('cover', file)

        if (editingId !== null) {
          const res = await updatePortfolioMultipart(editingId, data)
          const updated = res.portfolio || res
          setPortfolios((list) =>
            list.map((item) => (item.id === editingId ? updated : item))
          )
          setFeedback(`Portofolio "${updated.judul}" berhasil diperbarui.`)
        } else {
          const res = await createPortfolioMultipart(data)
          const created = res.portfolio || res
          setPortfolios((list) => [created, ...list])
          setFeedback(`Portofolio "${created.judul}" berhasil ditambahkan.`)
        }
      } else {
        // Mode luring: perubahan hanya disimpan di tampilan.
        if (editingId !== null) {
          setPortfolios((list) =>
            list.map((item) =>
              item.id === editingId
                ? { ...item, ...payload, tamu: Number(payload.tamu || 0) }
                : item
            )
          )
          setFeedback('Portofolio diperbarui (mode luring, backend belum terhubung).')
        } else {
          setPortfolios((list) => [
            {
              ...payload,
              tamu: Number(payload.tamu || 0),
              id: list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1,
            },
            ...list,
          ])
          setFeedback('Portofolio ditambahkan (mode luring, backend belum terhubung).')
        }
      }

      closeForm()
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan portofolio.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus portofolio "${item.judul}"?`)) return

    setErrorMsg('')
    setFeedback('')

    try {
      if (online) await deletePortfolioRequest(item.id)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus portofolio.')
      return
    }

    setPortfolios((list) => list.filter((entry) => entry.id !== item.id))
    setFeedback(`Portofolio "${item.judul}" dihapus.`)
  }

  return (
    <div className="admin-page catalog-page">
      <Navbar
        active="portfolio"
        onNavigate={onNavigate}
        adminUser={adminUser}
        onLogout={onLogout}
        subtitle="Portofolio Event"
      />

      <main className="admin-content">
        <div className="admin-page-heading">
          <div>
            <h2>Portofolio</h2>
            <p>
              {portfolios.length} event telah diselenggarakan dengan total{' '}
              {totalGuests.toLocaleString('id-ID')} tamu.
              {loading ? ' Memuat data...' : online ? ' Terhubung ke backend.' : ' Mode luring.'}
            </p>
          </div>
          <button type="button" className="admin-primary-button" onClick={openCreate}>
            + Tambah Portofolio
          </button>
        </div>

        {feedback && <p className="admin-feedback">{feedback}</p>}
        {errorMsg && <p className="error-text">{errorMsg}</p>}

        {showForm && (
          <form className="portfolio-form" onSubmit={handleSubmit}>
            <div className="portfolio-form-head">
              <h3>{editingId !== null ? 'Ubah Portofolio' : 'Portofolio Baru'}</h3>
              <button
                type="button"
                className="admin-text-button"
                onClick={closeForm}
              >
                Batal
              </button>
            </div>

            <div className="portfolio-form-grid">
              <label>
                Judul
                <input
                  type="text"
                  value={form.judul}
                  onChange={setField('judul')}
                  placeholder="Contoh: Pernikahan Andi & Sari"
                  required
                />
              </label>

              <label>
                Kategori
                <select value={form.kategori} onChange={setField('kategori')}>
                  {CATEGORIES.filter((item) => item !== 'Semua').map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Tanggal Event
                <input type="date" value={form.tanggal} onChange={setField('tanggal')} />
              </label>

              <label>
                Lokasi
                <input
                  type="text"
                  value={form.lokasi}
                  onChange={setField('lokasi')}
                  placeholder="Contoh: Grand Hotel Medan"
                />
              </label>

              <label>
                Jumlah Tamu
                <input
                  type="number"
                  min="0"
                  value={form.tamu}
                  onChange={setField('tamu')}
                  placeholder="0"
                />
              </label>

              <label>
                Paket
                <select value={form.paket} onChange={setField('paket')}>
                  <option value="Basic">Basic</option>
                  <option value="Premium">Premium</option>
                  <option value="Exclusive">Exclusive</option>
                </select>
              </label>

              <label className="portfolio-form-wide">
                Deskripsi
                <textarea
                  rows="3"
                  value={form.deskripsi}
                  onChange={setField('deskripsi')}
                  placeholder="Ceritakan singkat tentang acara ini"
                />
              </label>

              <label className="portfolio-form-wide">
                Foto Sampul
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                />
                {form.gambar && !file && (
                  <small>
                    Foto sekarang: <code>{form.gambar}</code>
                  </small>
                )}
              </label>
            </div>

            <div className="form-submit-row">
              <button type="submit" className="admin-primary-button" disabled={saving}>
                {saving ? 'Menyimpan...' : editingId !== null ? 'Simpan Perubahan' : 'Tambah Portofolio'}
              </button>
            </div>
          </form>
        )}

        <div className="catalog-toolbar">
          <input
            type="text"
            placeholder="Cari event..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="filter-group">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-chip ${category === item ? 'active' : ''}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <p className="catalog-count">
          Menampilkan {filteredPortfolios.length} dari {portfolios.length} event
        </p>

        {filteredPortfolios.length === 0 ? (
          <p className="admin-empty-state">Tidak ada event yang sesuai.</p>
        ) : (
          <section className="portfolio-grid">
            {filteredPortfolios.map((item) => (
              <article key={item.id} className="portfolio-card">
                <div className={`portfolio-cover ${coverClass(item.kategori)}`}>
                  {item.gambar && (
                    <img
                      src={resolveImage(item.gambar)}
                      alt={item.judul}
                      className="portfolio-cover-img"
                    />
                  )}
                  <span className="portfolio-category-badge">{item.kategori}</span>
                </div>

                <div className="portfolio-body">
                  <h3>{item.judul}</h3>
                  <p className="portfolio-meta">
                    {formatDate(item.tanggal)} · {item.lokasi || '-'}
                  </p>
                  <p>{item.deskripsi}</p>

                  <div className="portfolio-stats">
                    <span className="service-tag">{Number(item.tamu || 0)} tamu</span>
                    <span className="service-tag">Paket {item.paket}</span>
                  </div>

                  <div className="portfolio-actions">
                    <button
                      type="button"
                      className="admin-text-button"
                      onClick={() => openEdit(item)}
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      className="admin-text-button danger"
                      onClick={() => handleDelete(item)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}

export default Portfolio
