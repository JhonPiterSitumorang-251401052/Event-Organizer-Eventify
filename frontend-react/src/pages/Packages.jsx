import { useEffect, useState } from 'react'
import '../styles/style.css'
import Navbar from '../components/Navbar'
import { getPackages } from '../services/api'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

function Packages({ adminUser, onLogout, onNavigate }) {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true

    async function loadPackages() {
      try {
        const data = await getPackages()

        if (alive) {
          setPackages(data)
          setError('')
        }
      } catch (err) {
        if (alive) {
          setError(err.message || 'Gagal mengambil data paket.')
        }
      } finally {
        if (alive) {
          setLoading(false)
        }
      }
    }

    loadPackages()

    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="admin-page catalog-page">
      <Navbar
        active="packages"
        onNavigate={onNavigate}
        adminUser={adminUser}
        onLogout={onLogout}
        subtitle="Paket Event"
      />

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

        {loading ? (
          <div className="dashboard-panel">
            <p>Memuat data paket...</p>
          </div>
        ) : error ? (
          <div className="dashboard-panel">
            <p>{error}</p>
          </div>
        ) : packages.length === 0 ? (
          <div className="dashboard-panel">
            <p>Belum ada paket aktif di database.</p>
          </div>
        ) : (
          <section className="package-grid">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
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

                <p className="package-tagline">
                  {pkg.tagline || 'Paket layanan Eventify'}
                </p>

                <p>
                  Kapasitas hingga{' '}
                  {Number(pkg.capacity).toLocaleString('id-ID')} tamu
                </p>

                <div className="package-price">
                  {formatRupiah(pkg.price)}
                </div>

                <ul className="package-features">
                  {(Array.isArray(pkg.features) ? pkg.features : []).map(
                    (feature, index) => (
                      <li key={`${pkg.id}-${index}`}>{feature}</li>
                    )
                  )}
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
        )}
      </main>
    </div>
  )
}

export default Packages