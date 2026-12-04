import { useEffect, useMemo, useState } from 'react'
import { fetchSchedules } from '../services/scheduleService'

function Dashboard({ adminUser, onLogout, onNavigate }) {
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadSchedules() {
      const data = await fetchSchedules()
      setSchedules(data)
      setLoading(false)
    }

    loadSchedules()
  }, [])

  const today = new Date()
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  const currentMonth = todayKey.slice(0, 7)

  const summary = useMemo(() => {
    const booked = schedules.filter((item) => item.status === 'booked')
    const blocked = schedules.filter((item) => item.status === 'blocked')
    const available = schedules.filter((item) => item.status === 'available')

    const thisMonth = booked.filter(
      (item) => item.tanggal?.startsWith(currentMonth)
    )

    const upcoming = booked
      .filter((item) => item.tanggal >= todayKey)
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
      .slice(0, 5)

    return {
      total: schedules.length,
      booked: booked.length,
      blocked: blocked.length,
      available: available.length,
      thisMonth: thisMonth.length,
      upcoming,
    }
  }, [schedules, currentMonth, todayKey])

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div>
          <h1 className="logo">
            <span className="logo-event">Event</span>
            <span className="logo-ify">ify</span>
          </h1>
          <span className="login-subtitle">Admin Dashboard</span>
        </div>

        <nav className="admin-nav">
          <button
            className="admin-nav-link active"
            onClick={() => onNavigate('dashboard')}
          >
            Dashboard
          </button>
          <button
            className="admin-nav-link"
            onClick={() => onNavigate('booking')}
          >
            Booking
          </button>
          <button
            className="admin-nav-link"
            onClick={() => onNavigate('calendar')}
          >
            Kalender
          </button>         
           <button
            className="admin-nav-link"
            onClick={() => onNavigate('packages')}
          >
            Paket
          </button>
          <button
            className="admin-nav-link"
            onClick={() => onNavigate('services')}
          >
            Layanan
          </button>
          <button
            className="admin-nav-link"
            onClick={() => onNavigate('portfolio')}
          >
            Portofolio
          </button>

          <span className="admin-badge">
            {adminUser?.email || 'Admin'}
          </span>

          <button type="button" className="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </nav>
      </header>

      <main className="admin-content">
        <div className="admin-page-heading">
          <div>
            <h2>Dashboard</h2>
            <p>Ringkasan aktivitas dan jadwal Eventify.</p>
          </div>
          <button
            className="admin-primary-button"
            onClick={() => onNavigate('calendar')}
          >
            Kelola Kalender
          </button>
        </div>

        {loading ? (
          <p>Memuat data jadwal...</p>
        ) : (
          <>
            <section className="dashboard-stats">
              <div className="dashboard-stat-card">
                <span>Total Data Jadwal</span>
                <strong>{summary.total}</strong>
              </div>

              <div className="dashboard-stat-card">
                <span>Terbooking</span>
                <strong>{summary.booked}</strong>
              </div>

              <div className="dashboard-stat-card">
                <span>Diblokir</span>
                <strong>{summary.blocked}</strong>
              </div>

              <div className="dashboard-stat-card">
                <span>Kosong / Tersedia</span>
                <strong>{summary.available}</strong>
              </div>
            </section>

            <section className="dashboard-panel">
              <h3>Informasi Jadwal</h3>
              <p>
                Terdapat <strong>{summary.thisMonth}</strong> jadwal
                terbooking pada bulan ini.
              </p>
              <p>
                Data jadwal yang tersimpan saat ini: <strong>{summary.total}</strong>.
              </p>
            </section>

            <section className="dashboard-panel">
              <div className="admin-section-heading">
                <h3>Jadwal Terdekat</h3>
                <button
                  className="admin-text-button"
                  onClick={() => onNavigate('booking')}
                >
                  Lihat semua booking
                </button>
              </div>

              {summary.upcoming.length === 0 ? (
                <p className="admin-empty-state">
                  Belum ada jadwal terbooking yang akan datang.
                </p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Tanggal</th>
                        <th>Nama Event</th>
                        <th>Klien</th>
                        <th>Paket</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.upcoming.map((item) => (
                        <tr key={item.id}>
                          <td>{formatDate(item.tanggal)}</td>
                          <td>{item.judul_event || '-'}</td>
                          <td>{item.klien || '-'}</td>
                          <td>{item.paket || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default Dashboard
