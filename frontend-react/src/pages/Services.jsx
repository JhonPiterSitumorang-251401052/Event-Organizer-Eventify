import { useEffect, useMemo, useState } from 'react'
import '../styles/style.css'
import Navbar from '../components/Navbar'
import { getServices } from '../services/api'

const CATEGORIES = ['Semua', 'Jenis Acara', 'Layanan Pendukung']

const SERVICE_META = {
  'Wedding Organizer': {
    prep: 'Persiapan H-30 s/d Hari-H',
    highlights: [
      'Penyusunan rundown & koordinasi vendor',
      'Pendampingan akad, resepsi & hari-H',
    ],
  },
  'Corporate Event': {
    prep: 'Persiapan H-14 s/d Hari-H',
    highlights: [
      'Konsep acara resmi, launching & gathering',
      'Koordinasi panggung, rundown & tamu VIP',
    ],
  },
  'Birthday dan Party': {
    prep: 'Persiapan H-7 s/d Hari-H',
    highlights: [
      'Penyesuaian tema & dekorasi perayaan',
      'Pengaturan hiburan, konsumsi & alur acara',
    ],
  },
  'Seminar dan Workshop': {
    prep: 'Persiapan H-14 s/d Hari-H',
    highlights: [
      'Alur registrasi peserta & pembagian materi',
      'Kesiapan teknis ruangan, layar & audio',
    ],
  },
  'Dekorasi dan Venue Styling': {
    prep: 'Setup H-1 Acara',
    highlights: [
      'Desain panggung, pelaminan & backdrop',
      'Penataan tata ruang sesuai konsep klien',
    ],
  },
  Catering: {
    prep: 'Konfirmasi Menu H-5',
    highlights: [
      'Pilihan prasmanan, snack box & menu khusus',
      'Penataan buffet & pelayanan tim konsumsi',
    ],
  },
  'Dokumentasi Foto dan Video': {
    prep: 'Liputan Penuh Acara',
    highlights: [
      'Liputan foto momen penting & dokumentasi video',
      'Hasil terstruktur untuk kenang-kenangan acara',
    ],
  },
  'Sound System dan Lighting': {
    prep: 'Instalasi & Cek Sound H-1',
    highlights: [
      'Set audio jernih & pencahayaan panggung',
      'Pendampingan teknisi selama acara berlangsung',
    ],
  },
  'MC dan Hiburan': {
    prep: 'Briefing Rundown H-3',
    highlights: [
      'Pemandu acara sesuai karakter event',
      'Opsi band atau penampil pendukung suasana',
    ],
  },
}

const DEFAULT_SERVICES = [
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

const renderServiceIcon = (name) => {
  const props = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  }

  switch (name) {
    case 'Wedding Organizer':
      return (
        <svg {...props}>
          <circle cx="9.5" cy="13" r="5" />
          <circle cx="14.5" cy="13" r="5" />
          <path d="M12 5l1.5 2.5L12 10l-1.5-2.5L12 5z" />
        </svg>
      )
    case 'Corporate Event':
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9 9h2v2H9zM13 9h2v2h-2zM9 13h2v2H9zM13 13h2v2h-2z" />
        </svg>
      )
    case 'Birthday dan Party':
      return (
        <svg {...props}>
          <path d="M12 3v3" />
          <path d="M8 6h8v4H8z" />
          <path d="M5 10h14a2 2 0 0 1 2 2v7H3v-7a2 2 0 0 1 2-2z" />
          <path d="M3 15h18" />
        </svg>
      )
    case 'Seminar dan Workshop':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4M7 9h6M7 12h4" />
        </svg>
      )
    case 'Dekorasi dan Venue Styling':
      return (
        <svg {...props}>
          <path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-3.9 5.6-.8L12 3z" />
        </svg>
      )
    case 'Catering':
      return (
        <svg {...props}>
          <path d="M3 18h18" />
          <path d="M5 18a7 7 0 0 1 14 0" />
          <path d="M12 8V6" />
        </svg>
      )
    case 'Dokumentasi Foto dan Video':
      return (
        <svg {...props}>
          <path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      )
    case 'Sound System dan Lighting':
      return (
        <svg {...props}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <circle cx="12" cy="9" r="2" />
          <circle cx="12" cy="15" r="3" />
        </svg>
      )
    case 'MC dan Hiburan':
      return (
        <svg {...props}>
          <path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" />
          <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v3M8 21h8" />
        </svg>
      )
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      )
  }
}

function Services({ adminUser, onLogout, onNavigate }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Semua')
  const [services, setServices] = useState(DEFAULT_SERVICES)

  useEffect(() => {
    let active = true
    getServices()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) setServices(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const summary = useMemo(() => {
    const jenisAcara = services.filter((s) => s.kategori === 'Jenis Acara').length
    const pendukung = services.filter((s) => s.kategori === 'Layanan Pendukung').length
    return { total: services.length, jenisAcara, pendukung }
  }, [services])

  const filteredServices = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return services.filter((item) => {
      const matchesCategory = category === 'Semua' || item.kategori === category
      const matchesSearch =
        item.nama.toLowerCase().includes(keyword) ||
        item.deskripsi.toLowerCase().includes(keyword)

      return matchesCategory && matchesSearch
    })
  }, [search, category, services])

  return (
    <div className="admin-page catalog-page">
      <Navbar
        active="services"
        onNavigate={onNavigate}
        adminUser={adminUser}
        onLogout={onLogout}
        subtitle="Layanan Eventify"
      />

      <main className="admin-content">
        <div className="admin-page-heading">
          <div>
            <h2>Layanan</h2>
            <p>Pilih layanan utama maupun pendukung sesuai kebutuhan acara Anda.</p>
          </div>
          <button
            type="button"
            className="admin-primary-button"
            onClick={() => onNavigate('packages')}
          >
            Lihat Paket
          </button>
        </div>

        <div className="service-summary-bar">
          <div className="service-summary-item">
            <strong>{summary.total}</strong>
            <span>Total Layanan</span>
          </div>
          <div className="service-summary-item">
            <strong>{summary.jenisAcara}</strong>
            <span>Jenis Acara Utama</span>
          </div>
          <div className="service-summary-item">
            <strong>{summary.pendukung}</strong>
            <span>Layanan Pendukung</span>
          </div>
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
          Menampilkan {filteredServices.length} dari {services.length} layanan
        </p>

        {filteredServices.length === 0 ? (
          <p className="admin-empty-state">Tidak ada layanan yang sesuai.</p>
        ) : (
          <section className="service-grid">
            {filteredServices.map((item) => {
              const meta = SERVICE_META[item.nama] || {
                prep: 'Jadwal Fleksibel',
                highlights: [
                  'Penyesuaian kebutuhan sesuai konsep acara',
                  'Koordinasi tim Eventify dari persiapan hingga hari-H',
                ],
              }

              return (
                <article key={item.id} className="service-card">
                  <div className="service-card-top">
                    <div className="service-icon">{renderServiceIcon(item.nama)}</div>
                    <span className="service-tag">{item.kategori}</span>
                  </div>

                  <h3>{item.nama}</h3>
                  <span className="service-prep-badge">{meta.prep}</span>
                  <p>{item.deskripsi}</p>

                  <ul className="service-highlights">
                    {meta.highlights.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>

                  <div className="service-card-footer">
                    <button
                      type="button"
                      className="service-link-btn"
                      onClick={() => onNavigate('booking')}
                    >
                      Booking Layanan
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        )}

        <div className="service-bottom-banner">
          <div>
            <h4>Ingin paket bundling yang lebih hemat?</h4>
            <p>
              Gabungkan beberapa layanan sekaligus melalui pilihan paket Basic,
              Premium, atau Exclusive.
            </p>
          </div>
          <button
            type="button"
            className="service-banner-btn"
            onClick={() => onNavigate('packages')}
          >
            Bandingkan Paket
          </button>
        </div>
      </main>
    </div>
  )
}

export default Services