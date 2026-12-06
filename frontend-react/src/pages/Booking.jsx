import { useEffect, useMemo, useState } from 'react'
import { fetchBookings } from '../services/scheduleService'
import Navbar from '../components/Navbar'

function Booking({ adminUser, onLogout, onNavigate }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    async function loadBookings() {
      try {
        const data = await fetchBookings()
        setBookings(data)
      } catch (err) {
        setError(err.message || 'Gagal memuat data booking.')
      } finally {
        setLoading(false)
      }
    }

    loadBookings()
  }, [])

  const filteredBookings = useMemo(() => {
    return bookings
      .filter((item) => {
        const keyword = search.toLowerCase()

        const matchesSearch =
          (item.kode_booking || '').toLowerCase().includes(keyword) ||
          (item.nama_event || '').toLowerCase().includes(keyword) ||
          (item.pelanggan || '').toLowerCase().includes(keyword) ||
          (item.tanggal || '').includes(keyword)

        const matchesStatus =
          statusFilter === 'all' ||
          item.status_booking === statusFilter

        return matchesSearch && matchesStatus
      })
      .sort((a, b) =>
        (a.tanggal || '').localeCompare(b.tanggal || '')
      )
  }, [bookings, search, statusFilter])

  const bookingStatuses = useMemo(() => {
    return [...new Set(
      bookings
        .map((item) => item.status_booking)
        .filter(Boolean)
    )]
  }, [bookings])

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0)
  }

  return (
    <div className="admin-page">
      <Navbar
        active="booking"
        onNavigate={onNavigate}
        adminUser={adminUser}
        onLogout={onLogout}
        subtitle="Admin Dashboard"
      />

      <main className="admin-content">
        <div className="admin-page-heading">
          <div>
            <h2>Data Booking</h2>
            <p>Kelola dan pantau data pemesanan event pelanggan.</p>
          </div>

          <button
            className="admin-primary-button"
            onClick={() => onNavigate('calendar')}
          >
            Buka Kalender
          </button>
        </div>

        <section className="booking-panel">
          <div className="booking-toolbar">
            <input
              type="text"
              placeholder="Cari kode booking, event, pelanggan, atau tanggal..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Semua Status</option>

              {bookingStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p>Memuat data booking...</p>
          ) : error ? (
            <p className="admin-empty-state">{error}</p>
          ) : filteredBookings.length === 0 ? (
            <p className="admin-empty-state">
              Tidak ada data booking yang sesuai.
            </p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Kode Booking</th>
                    <th>Tanggal Event</th>
                    <th>Nama Event</th>
                    <th>Pelanggan</th>
                    <th>Paket</th>
                    <th>Total Harga</th>
                    <th>Dibayar</th>
                    <th>Sisa Pembayaran</th>
                    <th>Status Booking</th>
                    <th>Status Pembayaran</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((item) => (
                    <tr key={item.id}>
                      <td>{item.kode_booking || '-'}</td>
                      <td>{formatDate(item.tanggal)}</td>
                      <td>{item.nama_event || '-'}</td>
                      <td>{item.pelanggan || '-'}</td>
                      <td>{item.paket || '-'}</td>
                      <td>{formatRupiah(item.total_harga)}</td>
                      <td>{formatRupiah(item.jumlah_dibayar)}</td>
                      <td>{formatRupiah(item.sisa_pembayaran)}</td>
                      <td>
                        <span className="booking-status">
                          {item.status_booking || '-'}
                        </span>
                      </td>
                      <td>
                        <span className="booking-status">
                          {item.status_pembayaran || '-'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && (
            <p className="booking-total">
              Menampilkan {filteredBookings.length} dari {bookings.length} data booking.
            </p>
          )}
        </section>
      </main>
    </div>
  )
}

export default Booking