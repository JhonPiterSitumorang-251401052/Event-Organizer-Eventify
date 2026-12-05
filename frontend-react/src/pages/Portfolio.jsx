import { useMemo, useState } from 'react'
import '../styles/style.css'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'booking', label: 'Booking' },
  { id: 'calendar', label: 'Kalender' },
  { id: 'packages', label: 'Paket' },
  { id: 'services', label: 'Layanan' },
  { id: 'portfolio', label: 'Portofolio' },
]

const CATEGORIES = ['Semua', 'Pernikahan', 'Korporat', 'Ulang Tahun', 'Seminar']

const PORTFOLIOS = [
  {
    id: 1,
    judul: 'Akad dan Resepsi Andi & Sari',
    kategori: 'Pernikahan',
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
    kategori: 'Korporat',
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
    kategori: 'Ulang Tahun',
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
    kategori: 'Korporat',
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
    kategori: 'Pernikahan',
    tanggal: '2026-10-25',
    lokasi: 'Penginapan Tepi Danau Samosir',
    tamu: 200,
    paket: 'Premium',
    gambar: '/assets/images/wedding-2-pringket.jpg',
    deskripsi:
      'Pernikahan adat dengan pelaminan tradisional dan dokumentasi foto serta video.',
  },
]

const coverClass = (category) =>
  `cover-${category.toLowerCase().replace(/\s+/g, '-')}`

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

function Portfolio({ adminUser, onLogout, onNavigate }) {
  const [category, setCategory] = useState('Semua')
  const [search, setSearch] = useState('')

  const filteredPortfolios = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return PORTFOLIOS.filter((item) => {
      const matchesCategory = category === 'Semua' || item.kategori === category
      const matchesSearch =
        item.judul.toLowerCase().includes(keyword) ||
        item.deskripsi.toLowerCase().includes(keyword)

      return matchesCategory && matchesSearch
    }).sort((a, b) => b.tanggal.localeCompare(a.tanggal))
  }, [category, search])

  const totalGuests = PORTFOLIOS.reduce((sum, item) => sum + item.tamu, 0)

  return (
    <div className="admin-page catalog-page">
      <header className="admin-topbar">
        <div>
          <h1 className="logo">
            <span className="logo-event">Event</span>
            <span className="logo-ify">ify</span>
          </h1>
          <span className="login-subtitle">Portofolio Event</span>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-link ${item.id === 'portfolio' ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}

          <span className="admin-badge">{adminUser?.email || 'Admin'}</span>

          <button type="button" className="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </nav>
      </header>

      <main className="admin-content">
        <div className="admin-page-heading">
          <div>
            <h2>Portofolio</h2>
            <p>
              {PORTFOLIOS.length} event telah diselenggarakan dengan total{' '}
              {totalGuests.toLocaleString('id-ID')} tamu.
            </p>
          </div>
          <button
            type="button"
            className="admin-primary-button"
            onClick={() => onNavigate('calendar')}
          >
            Buka Kalender
          </button>
        </div>

        <div className="catalog-toolbar">
          <input
            type="text"
            placeholder="Cari event..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
          Menampilkan {filteredPortfolios.length} dari {PORTFOLIOS.length} event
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
                       src={item.gambar}
                       alt={item.judul}
                       className="portfolio-cover-img"
                     />
                  )}
                 <span className="portfolio-category-badge">{item.kategori}</span>
                </div>

                <div className="portfolio-body">
                  <h3>{item.judul}</h3>
                  <p className="portfolio-meta">
                    {formatDate(item.tanggal)} · {item.lokasi}
                  </p>
                  <p>{item.deskripsi}</p>

                  <div className="portfolio-stats">
                    <span className="service-tag">{item.tamu} tamu</span>
                    <span className="service-tag">Paket {item.paket}</span>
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
