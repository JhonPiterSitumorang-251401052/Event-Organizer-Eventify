
import '../styles/style.css'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'booking', label: 'Booking' },
  { id: 'calendar', label: 'Kalender' },
  { id: 'packages', label: 'Paket' },
  { id: 'services', label: 'Layanan' },
  { id: 'portfolio', label: 'Portofolio' },
]

const PACKAGES = [
  {
    name: 'Basic',
    tagline: 'Untuk acara sederhana, hingga 100 tamu',
    price: 15000000,
    popular: false,
    features: [
      'Konsultasi dan perencanaan konsep',
      'Dekorasi standar',
      'Sound system dasar',
      '1 MC',
      '3 crew pendamping',
    ],
    unavailable: [
      'Dokumentasi foto dan video',
      'Hiburan / live music',
    ],
  },
  {
    name: 'Premium',
    tagline: 'Untuk acara menengah, hingga 250 tamu',
    price: 35000000,
    popular: true,
    features: [
      'Semua fasilitas Basic',
      'Dekorasi tematik custom',
      'Sound dan lighting profesional',
      'Dokumentasi foto dan video',
      'Live music / hiburan',
      '8 crew pendamping',
      'Koordinator hari-H',
    ],
    unavailable: [],
  },
  {
    name: 'Exclusive',
    tagline: 'Layanan penuh, hingga 500 tamu',
    price: 75000000,
    popular: false,
    features: [
      'Semua fasilitas Premium',
      'Dekorasi mewah dan panggung 3D',
      'Dokumentasi + drone dan highlight video',
      'Artis / entertainer pilihan',
      'Katering premium dan tester menu',
      '15 crew pendamping',
      'Event planner khusus (dedicated)',
    ],
    unavailable: [],
  },
]

const COMPARISON = [
  {
    label: 'Konsultasi dan perencanaan konsep',
    values: [true, true, true],
  },
  {
    label: 'Dekorasi',
    values: ['Standar', 'Tematik custom', 'Mewah dan panggung 3D'],
  },
  {
    label: 'Sound system',
    values: ['Dasar', 'Profesional', 'Fasilitas Premium'],
  },
  {
    label: 'Lighting profesional',
    values: [false, true, true],
  },
  {
    label: 'MC',
    values: ['1 MC', 'Termasuk Basic', 'Termasuk Premium'],
  },
  {
    label: 'Dokumentasi foto dan video',
    values: [false, true, true],
  },
  {
    label: 'Drone dan highlight video',
    values: [false, false, true],
  },
  {
    label: 'Hiburan / live music',
    values: [false, true, true],
  },
  {
    label: 'Artis / entertainer pilihan',
    values: [false, false, true],
  },
  {
    label: 'Katering premium dan tester menu',
    values: [false, false, true],
  },
  {
    label: 'Jumlah crew pendamping',
    values: ['3 crew', '8 crew', '15 crew'],
  },
  {
    label: 'Koordinator hari-H',
    values: [false, true, true],
  },
  {
    label: 'Event planner khusus',
    values: [false, false, true],
  },
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)

function Packages({ adminUser, onLogout, onNavigate }) {
  const renderCell = (value) => {
    if (value === true) {
      return <span className="compare-yes">✓</span>
    }

    if (value === false) {
      return <span className="compare-no">×</span>
    }

    return value
  }

  return (
    <div className="admin-page catalog-page">
      <header className="admin-topbar">
        <div>
          <h1 className="logo">
            <span className="logo-event">Event</span>
            <span className="logo-ify">ify</span>
          </h1>
          <span className="login-subtitle">Paket Event</span>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-link ${
                item.id === 'packages' ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}

          <span className="admin-badge">
            {adminUser?.email || 'Admin'}
          </span>

          <button
            type="button"
            className="btn-logout"
            onClick={onLogout}
          >
            Logout
          </button>
        </nav>
      </header>

      <main className="admin-content">
        <div className="admin-page-heading">
          <div>
            <h2>Paket Event</h2>
            <p>
              Pilihan paket layanan yang ditawarkan Eventify kepada klien.
            </p>
          </div>

          <button
            type="button"
            className="admin-primary-button"
            onClick={() => onNavigate('calendar')}
          >
            Cek Jadwal Kosong
          </button>
        </div>

        <section className="package-grid">
          {PACKAGES.map((pkg) => (
            <article
              key={pkg.name}
              className={`package-card ${
                pkg.popular ? 'is-popular' : ''
              }`}
            >
              {pkg.popular && (
                <span className="package-badge">
                  Paling Populer
                </span>
              )}

              <h3>{pkg.name}</h3>
              <p className="package-tagline">{pkg.tagline}</p>

              <div className="package-price">
                {formatRupiah(pkg.price)}
              </div>

              <ul className="package-features">
                {pkg.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              {pkg.unavailable.length > 0 && (
                <ul className="package-unavailable">
                  {pkg.unavailable.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                className="admin-primary-button"
                onClick={() => onNavigate('booking')}
              >
                Lihat Booking {pkg.name}
              </button>
            </article>
          ))}
        </section>

        <section className="dashboard-panel">
          <h3>Perbandingan Paket</h3>

          <div className="admin-table-wrapper">
            <table className="admin-table compare-table">
              <thead>
                <tr>
                  <th>Fasilitas</th>
                  {PACKAGES.map((pkg) => (
                    <th key={pkg.name}>{pkg.name}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>

                    {row.values.map((value, index) => (
                      <td key={PACKAGES[index].name}>
                        {renderCell(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Packages
