import { useEffect, useMemo, useState } from 'react'
import {
  createSchedule,
  deleteSchedule,
  fetchSchedules,
  updateSchedule,
} from '../services/scheduleService'

const DAYS_HEADER = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

function formatDateKey(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}-${mm}-${dd}`
}

function Calendar({ adminUser, onLogout, onNavigate }) {
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 11, 1))
  const [schedules, setSchedules] = useState([])
  const [selectedDate, setSelectedDate] = useState('2026-12-05')
  const [editingId, setEditingId] = useState(null)
  const [formState, setFormState] = useState({
    status: 'booked',
    judul_event: '',
    klien: '',
    paket: 'Basic',
    catatan: '',
  })
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      const data = await fetchSchedules()
      if (active) {
        setSchedules(data)
        setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const schedulesByDate = useMemo(() => {
    const map = {}
    for (const item of schedules) {
      if (!item.tanggal) continue
      if (!map[item.tanggal]) map[item.tanggal] = []
      map[item.tanggal].push(item)
    }
    return map
  }, [schedules])

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(year, month, 1).getDay()
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ type: 'empty', key: `empty-${i}` })
    }

    for (let day = 1; day <= totalDaysInMonth; day++) {
      const dateKey = formatDateKey(year, month, day)
      const items = schedulesByDate[dateKey] || []
      const isOccupied = items.some((it) => it.status === 'booked' || it.status === 'blocked')
      cells.push({
        type: 'day',
        key: dateKey,
        day,
        dateKey,
        items,
        isOccupied,
      })
    }

    return cells
  }, [year, month, schedulesByDate])

  const monthSummary = useMemo(() => {
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate()
    let occupiedDays = 0
    for (let day = 1; day <= totalDaysInMonth; day++) {
      const key = formatDateKey(year, month, day)
      const items = schedulesByDate[key] || []
      if (items.some((it) => it.status === 'booked' || it.status === 'blocked')) {
        occupiedDays += 1
      }
    }
    return {
      occupiedDays,
      availableDays: totalDaysInMonth - occupiedDays,
    }
  }, [year, month, schedulesByDate])

  const resetFormForDate = (dateKey) => {
    setSelectedDate(dateKey)
    setEditingId(null)
    setFormState({
      status: 'booked',
      judul_event: '',
      klien: '',
      paket: 'Basic',
      catatan: '',
    })
    setFeedback('')
  }

  const handleSelectScheduleToEdit = (item) => {
    setSelectedDate(item.tanggal)
    setEditingId(item.id)
    setFormState({
      status: item.status || 'booked',
      judul_event: item.judul_event || '',
      klien: item.klien || '',
      paket: item.paket || 'Basic',
      catatan: item.catatan || '',
    })
    setFeedback('')
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      tanggal: selectedDate,
      status: formState.status,
      judul_event: formState.judul_event.trim() || 'Jadwal Event',
      klien: formState.klien.trim() || '-',
      paket: formState.paket,
      catatan: formState.catatan.trim(),
    }

    if (editingId !== null) {
      const next = await updateSchedule(editingId, payload)
      setSchedules(next)
      setFeedback('Jadwal berhasil diperbarui.')
      setEditingId(null)
    } else {
      const next = await createSchedule(payload)
      setSchedules(next)
      setFeedback('Jadwal baru berhasil ditambahkan ke kalender.')
    }

    setFormState({
      status: 'booked',
      judul_event: '',
      klien: '',
      paket: 'Basic',
      catatan: '',
    })
  }

  const handleSetAvailable = async (item) => {
    const next = await updateSchedule(item.id, {
      ...item,
      status: 'available',
      catatan: item.catatan || 'Ditandai kosong / tersedia oleh admin',
    })
    setSchedules(next)
    setFeedback(`Tanggal ${item.tanggal} ditandai kosong (tersedia).`)
  }

  const handleDelete = async (id) => {
    const next = await deleteSchedule(id)
    setSchedules(next)
    if (editingId === id) {
      setEditingId(null)
    }
    setFeedback('Data jadwal dihapus.')
  }

  const selectedDateSchedules = schedulesByDate[selectedDate] || []

  return (
    <div className="admin-calendar-page">
      <header className="admin-topbar">
        <div>
          <h1 className="logo">
            <span className="logo-event">Event</span>
            <span className="logo-ify">ify</span>
          </h1>
          <span className="login-subtitle">Kalender Jadwal Admin</span>
        </div>

        <nav className="admin-nav">
          <button
            className="admin-nav-link"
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
          <button className="admin-nav-link active">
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
          <span className="admin-badge">{adminUser?.email || 'Admin'}</span>
          <button type="button" className="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </nav>
      </header>

      <div className="calendar-layout">
        <section className="calendar-card">
          <div className="calendar-toolbar">
            <h2>
              {MONTH_NAMES[month]} {year}
            </h2>
            <div className="month-controls">
              <button
                type="button"
                onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              >
                Bulan Lalu
              </button>
              <button
                type="button"
                onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              >
                Bulan Depan
              </button>
            </div>
          </div>

          <div className="calendar-summary">
            <span className="status-pill status-available">
              Kosong / Tersedia: {monthSummary.availableDays} hari
            </span>
            <span className="status-pill status-booked">
              Terbooking / Diblokir: {monthSummary.occupiedDays} hari
            </span>
          </div>

          {loading ? (
            <p>Memuat jadwal...</p>
          ) : (
            <div className="calendar-grid">
              {DAYS_HEADER.map((d) => (
                <div key={d} className="calendar-day-header">
                  {d}
                </div>
              ))}

              {calendarCells.map((cell) => {
                if (cell.type === 'empty') {
                  return <div key={cell.key} className="calendar-cell empty-cell" />
                }

                const isSelected = cell.dateKey === selectedDate
                const cellStatusClass = cell.isOccupied ? 'cell-booked' : 'cell-available'

                return (
                  <button
                    key={cell.key}
                    type="button"
                    className={`calendar-cell ${cellStatusClass} ${isSelected ? 'cell-selected' : ''}`}
                    onClick={() => resetFormForDate(cell.dateKey)}
                  >
                    <div className="cell-top">
                      <span className="cell-date-num">{cell.day}</span>
                      <span className="cell-tag">
                        {cell.isOccupied ? 'Terbooking' : 'Kosong'}
                      </span>
                    </div>
                    {cell.items.length > 0 && (
                      <div className="cell-events">
                        {cell.items.slice(0, 2).map((ev) => (
                          <div key={ev.id} className="cell-event-preview">
                            {ev.judul_event}
                          </div>
                        ))}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <aside className="schedule-panel">
          <h3>Kelola Jadwal: {selectedDate}</h3>

          {feedback && <p className="info-text">{feedback}</p>}

          <div className="day-schedule-list">
            <h4>Daftar Jadwal di Tanggal Ini</h4>
            {selectedDateSchedules.length === 0 ? (
              <p className="empty-hint">
                Tanggal ini masih <strong>Kosong (Tersedia)</strong>. Isi form di bawah untuk mem-booking atau memblokir jadwal.
              </p>
            ) : (
              selectedDateSchedules.map((item) => (
                <div key={item.id} className="schedule-item">
                  <div className="schedule-item-head">
                    <strong>{item.judul_event}</strong>
                    <span className={`badge-${item.status}`}>{item.status}</span>
                  </div>
                  <p>Klien: {item.klien} | Paket: {item.paket}</p>
                  {item.catatan && <p className="schedule-note">Catatan: {item.catatan}</p>}
                  <div className="schedule-actions">
                    <button type="button" onClick={() => handleSelectScheduleToEdit(item)}>
                      Edit
                    </button>
                    {item.status !== 'available' && (
                      <button type="button" onClick={() => handleSetAvailable(item)}>
                        Kosongkan
                      </button>
                    )}
                    <button type="button" onClick={() => handleDelete(item.id)}>
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <hr />

          <form onSubmit={handleFormSubmit} className="schedule-form">
            <h4>{editingId !== null ? 'Edit Jadwal' : 'Tambah / Modifikasi Jadwal'}</h4>

            <div className="form-group">
              <label htmlFor="sched-date">Tanggal</label>
              <input
                id="sched-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="sched-status">Status Ketersediaan</label>
              <select
                id="sched-status"
                value={formState.status}
                onChange={(e) => setFormState({ ...formState, status: e.target.value })}
              >
                <option value="booked">Terbooking (booked)</option>
                <option value="blocked">Diblokir Admin (blocked)</option>
                <option value="available">Kosong / Tersedia (available)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sched-title">Nama Event / Keterangan</label>
              <input
                id="sched-title"
                type="text"
                placeholder="Contoh: Akad & Resepsi Andi"
                value={formState.judul_event}
                onChange={(e) => setFormState({ ...formState, judul_event: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="sched-client">Nama Klien</label>
              <input
                id="sched-client"
                type="text"
                placeholder="Nama klien / pemesan"
                value={formState.klien}
                onChange={(e) => setFormState({ ...formState, klien: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="sched-package">Paket</label>
              <select
                id="sched-package"
                value={formState.paket}
                onChange={(e) => setFormState({ ...formState, paket: e.target.value })}
              >
                <option value="Basic">Basic</option>
                <option value="Premium">Premium</option>
                <option value="Exclusive">Exclusive</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sched-note">Catatan</label>
              <input
                id="sched-note"
                type="text"
                placeholder="Catatan tambahan admin"
                value={formState.catatan}
                onChange={(e) => setFormState({ ...formState, catatan: e.target.value })}
              />
            </div>

            <div className="form-submit-row">
              <button type="submit">
                {editingId !== null ? 'Simpan Perubahan' : 'Simpan Jadwal'}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setFormState({
                      status: 'booked',
                      judul_event: '',
                      klien: '',
                      paket: 'Basic',
                      catatan: '',
                    })
                  }}
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </aside>
      </div>
    </div>
  )
}

export default Calendar
