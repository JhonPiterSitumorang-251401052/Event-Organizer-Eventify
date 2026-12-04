import { useEffect, useMemo, useState } from 'react'
import {
  deleteSchedule,
  fetchSchedules,
  updateSchedule,
} from '../services/scheduleService'

function Booking({ adminUser, onLogout, onNavigate }) {
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    async function loadSchedules() {
      const data = await fetchSchedules()
      setSchedules(data)
      setLoading(false)
    }

    loadSchedules()
  }, [])

  const filteredSchedules = useMemo(() => {
    return schedules
      .filter((item) => {
        const keyword = search.toLowerCase()

        const matchesSearch =
          (item.judul_event || '').toLowerCase().includes(keyword) ||
          (item.klien || '').toLowerCase().includes(keyword) ||
          (item.tanggal || '').includes(keyword)

        const matchesStatus =
          statusFilter === 'all' || item.status === statusFilter

        return matchesSearch && matchesStatus
      })
      .sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''))
  }, [schedules, search, statusFilter])

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const getStatusLabel = (status) => {
    const labels = {
      booked: 'Terbooking',
      blocked: 'Diblokir',
      available: 'Tersedia',
    }

    return labels[status] || status
  }

  const handleSetAvailable = async (item) => {
    const next = await updateSchedule(item.id, {
      ...item,
      status: 'available',
      catatan: item.catatan || 'Ditandai tersedia oleh admin',
    })

    setSchedules(next)
    setFeedback('Jadwal berhasil ditandai tersedia.')
  }

  const handleDelete = async (id) => {
    const next = await deleteSchedule(id)
    setSchedules(next)
    setFeedback('Data jadwal berhasil dihapus.')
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
            className="admin-nav-link"
            onClick={() => onNavigate('dashboard')}
          >
            Dashboard
          </button>
          <button
            className="admin-nav-link active"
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
            <h2>Data Booking</h2>
            <p>Kelola dan pantau data pemesanan jadwal event.</p>
          </div>
          <button
            className="admin-primary-button"
            onClick={() => onNavigate('calendar')}
          >
            Buka Kalender
          </button>
        </div>

        {feedback && <p className="info-text">{feedback}</p>}

        <section className="booking-panel">
          <div className="booking-toolbar">
            <input
              type="text"
              placeholder="Cari nama event, klien, atau tanggal..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Semua Status</option>
              <option value="booked">Terbooking</option>
              <option value="blocked">Diblokir</option>
              <option value="available">Tersedia</option>
            </select>
          </div>

          {loading ? (
            <p>Memuat data booking...</p>
          ) : filteredSchedules.length === 0 ? (
            <p className="admin-empty-state">
              Tidak ada data jadwal yang sesuai.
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
                    <th>Status</th>
                    <th>Catatan</th>
                    <th>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSchedules.map((item) => (
                    <tr key={item.id}>
                      <td>{formatDate(item.tanggal)}</td>
                      <td>{item.judul_event || '-'}</td>
                      <td>{item.klien || '-'}</td>
                      <td>{item.paket || '-'}</td>
                      <td>
                        <span className={`booking-status status-${item.status}`}>
                          {getStatusLabel(item.status)}
                        </span>
                      </td>
                      <td>{item.catatan || '-'}</td>
                      <td>
                        <div className="booking-actions">
                          {item.status !== 'available' && (
                            <button
                              type="button"
                              onClick={() => handleSetAvailable(item)}
                            >
                              Kosongkan
                            </button>
                          )}

                          <button
                            type="button"
                            className="booking-delete-button"
                            onClick={() => handleDelete(item.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Booking
