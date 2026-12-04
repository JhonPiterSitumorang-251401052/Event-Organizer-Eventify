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
    tagline: 'Cocok untuk acara kecil dan sederhana.',
    price: 5000000,
    popular: false,
    features: [
      'Durasi acara hingga 4 jam',
      'Kapasitas hingga 100 tamu',
      'Dekorasi standar',
      '1 event coordinator',
      'Dokumentasi foto',
    ],
  },
  {
    name: 'Premium',
    tagline: 'Pilihan paling seimbang untuk acara menengah.',
    price: 12500000,
    popular: true,
    features: [
      'Durasi acara hingga 6 jam',
      'Kapasitas hingga 300 tamu',
      'Dekorasi tematik',
      '2 event coordinator',
      'Dokumentasi foto dan video',
      'Sound system dan lighting',
    ],
  },
  {
    name: 'Exclusive',
    tagline: 'Layanan lengkap untuk acara besar dan eksklusif.',
    price: 25000000,
    popular: false,
    features: [
      'Durasi acara hingga 10 jam',
      'Kapasitas lebih dari 500 tamu',
      'Dekorasi custom full konsep',
      'Tim event coordinator lengkap',
      'Dokumentasi foto, video, dan drone',
      'Sound system dan lighting profesional',
      'Catering dan MC',
    ],
  },
]

const COMPARISON = [
  { label: 'Durasi acara', values: ['4 jam', '6 jam', '10 jam'] },
  { label: 'Kapasitas tamu', values: ['100', '300', '500+'] },
  { label: 'Dekorasi', values: ['Standar', 'Tematik', 'Custom'] },
  { label: 'Dokumentasi foto', values: [true, true, true] },
  { label: 'Dokumentasi video', values: [false, true, true] },
  { label: 'Sound dan lighting', values: [false, true, true] },
  { label: 'Catering dan MC', values: [false, false, true] },
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)

function Packages({ adminUser, onLogout, onNavigate }) {
  const renderCell = (value) => {
    if (value === true) return <span className="compare-yes">✓</span>
    if (value === false) return <span className="compare-no">-</span>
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
              className={`admin-nav-link ${item.id === 'packages' ? 'active' : ''}`}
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
            <h2>Paket Event</h2>
            <p>Pilihan paket layanan yang ditawarkan Eventify kepada klien.</p>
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
              className={`package-card ${pkg.popular ? 'is-popular' : ''}`}
            >
              {pkg.popular && <span className="package-badge">Paling Populer</span>}

              <h3>{pkg.name}</h3>
              <p className="package-tagline">{pkg.tagline}</p>

              <div className="package-price">{formatRupiah(pkg.price)}</div>
              <div className="package-price-note">Harga mulai dari / event</div>

              <ul className="package-features">
                {pkg.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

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
                  <th>Fitur</th>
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
                      <td key={PACKAGES[index].name}>{renderCell(value)}</td>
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
