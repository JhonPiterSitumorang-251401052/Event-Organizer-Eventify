import { useEffect, useMemo, useState } from 'react'
import { fetchSchedules } from '../services/scheduleService'
import Navbar from '../components/Navbar'

function Dashboard({ adminUser, onLogout, onNavigate }) {
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadSchedules() {
      try {
        const data = await fetchSchedules()
        setSchedules(data)
      } catch (err) {
        setError(err.message || 'Gagal memuat data jadwal.')
      } finally {
        setLoading(false)
      }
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
    const scheduled = schedules.filter(
      (item) => item.status === 'Terjadwal'
    )

    const completed = schedules.filter(
      (item) => item.status === 'Selesai'
    )

    const thisMonth = scheduled.filter(
      (item) => item.tanggal?.startsWith(currentMonth)
    )

    const upcoming = scheduled
      .filter((item) => item.tanggal >= todayKey)
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
      .slice(0, 5)

    return {
      total: schedules.length,
      scheduled: scheduled.length,
      completed: completed.length,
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
      <Navbar
        active="dashboard"
        onNavigate={onNavigate}
        adminUser={adminUser}
        onLogout={onLogout}
        subtitle="Admin Dashboard"
      />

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
        ) : error ? (
          <p className="admin-empty-state">{error}</p>
        ) : (
          <>
            <section className="dashboard-stats">
              <div className="dashboard-stat-card">
                <span>Total Data Jadwal</span>
                <strong>{summary.total}</strong>
              </div>

              <div className="dashboard-stat-card">
                <span>Terjadwal</span>
                <strong>{summary.scheduled}</strong>
              </div>

              <div className="dashboard-stat-card">
                <span>Selesai</span>
                <strong>{summary.completed}</strong>
              </div>

              <div className="dashboard-stat-card">
                <span>Jadwal Bulan Ini</span>
                <strong>{summary.thisMonth}</strong>
              </div>
            </section>

            <section className="dashboard-panel">
              <h3>Informasi Jadwal</h3>

              <p>
                Terdapat <strong>{summary.thisMonth}</strong> jadwal
                berstatus Terjadwal pada bulan ini.
              </p>

              <p>
                Total jadwal yang tersimpan:
                {' '}
                <strong>{summary.total}</strong>.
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
                  Belum ada jadwal Terjadwal yang akan datang.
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