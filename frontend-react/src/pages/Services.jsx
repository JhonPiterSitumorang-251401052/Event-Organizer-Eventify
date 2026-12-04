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

const CATEGORIES = ['Semua', 'Jenis Acara', 'Layanan Pendukung']

const SERVICES = [
  {
    id: 1,
    nama: 'Wedding Organizer',
    kategori: 'Jenis Acara',
    deskripsi:
      'Perencanaan dan pelaksanaan pernikahan dari akad, resepsi, hingga rundown hari-H.',
  },
  {
    id: 2,
    nama: 'Corporate Event',
    kategori: 'Jenis Acara',
    deskripsi:
      'Penyelenggaraan acara perusahaan seperti product launching, gathering, dan annual dinner.',
  },
  {
    id: 3,
    nama: 'Birthday dan Party',
    kategori: 'Jenis Acara',
    deskripsi:
      'Pesta ulang tahun dan perayaan pribadi dengan tema yang disesuaikan keinginan klien.',
  },
  {
    id: 4,
    nama: 'Seminar dan Workshop',
    kategori: 'Jenis Acara',
    deskripsi:
      'Pengelolaan peserta, venue, materi, dan registrasi untuk seminar maupun workshop.',
  },
  {
    id: 5,
    nama: 'Dekorasi dan Venue Styling',
    kategori: 'Layanan Pendukung',
    deskripsi:
      'Penataan panggung, pelaminan, backdrop, dan dekorasi ruangan sesuai konsep acara.',
  },
  {
    id: 6,
    nama: 'Catering',
    kategori: 'Layanan Pendukung',
    deskripsi:
      'Menu prasmanan, snack box, hingga hidangan khusus dengan pilihan menu yang fleksibel.',
  },
  {
    id: 7,
    nama: 'Dokumentasi Foto dan Video',
    kategori: 'Layanan Pendukung',
    deskripsi:
      'Fotografer dan videografer profesional untuk mengabadikan setiap momen penting.',
  },
  {
    id: 8,
    nama: 'Sound System dan Lighting',
    kategori: 'Layanan Pendukung',
    deskripsi:
      'Penyediaan perangkat audio dan pencahayaan lengkap beserta teknisi di lokasi.',
  },
  {
    id: 9,
    nama: 'MC dan Hiburan',
    kategori: 'Layanan Pendukung',
    deskripsi:
      'Pembawa acara, band, dan penampil hiburan yang menyesuaikan suasana acara.',
  },
]

const getInitials = (name) =>
  name
    .split(' ')
    .filter((word) => word.length > 2)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

function Services({ adminUser, onLogout, onNavigate }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Semua')

  const filteredServices = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return SERVICES.filter((item) => {
      const matchesCategory = category === 'Semua' || item.kategori === category
      const matchesSearch =
        item.nama.toLowerCase().includes(keyword) ||
        item.deskripsi.toLowerCase().includes(keyword)

      return matchesCategory && matchesSearch
    })
  }, [search, category])

  return (
    <div className="admin-page catalog-page">
      <header className="admin-topbar">
        <div>
          <h1 className="logo">
            <span className="logo-event">Event</span>
            <span className="logo-ify">ify</span>
          </h1>
          <span className="login-subtitle">Layanan Eventify</span>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-link ${item.id === 'services' ? 'active' : ''}`}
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
            <h2>Layanan</h2>
            <p>Daftar layanan yang tersedia untuk kebutuhan event klien.</p>
          </div>
          <button
            type="button"
            className="admin-primary-button"
            onClick={() => onNavigate('packages')}
          >
            Lihat Paket
          </button>
        </div>

        <div className="catalog-toolbar">
          <input
            type="text"
            placeholder="Cari layanan..."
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
          Menampilkan {filteredServices.length} dari {SERVICES.length} layanan
        </p>

        {filteredServices.length === 0 ? (
          <p className="admin-empty-state">Tidak ada layanan yang sesuai.</p>
        ) : (
          <section className="service-grid">
            {filteredServices.map((item) => (
              <article key={item.id} className="service-card">
                <div className="service-icon">{getInitials(item.nama)}</div>
                <h3>{item.nama}</h3>
                <p>{item.deskripsi}</p>
                <span className="service-tag">{item.kategori}</span>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  )
}

export default Services
