
import { useEffect, useMemo, useState } from 'react'
import {
  createSchedule,
  deleteSchedule,
  fetchSchedules,
  fetchBookings,
  updateSchedule,
} from '../services/scheduleService'
import Navbar from '../components/Navbar'

const DAYS_HEADER = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]

function formatDateKey(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}-${mm}-${dd}`
}

function getTodayKey() {
  const today = new Date()
  return formatDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )
}

const EMPTY_FORM = {
  booking_id: '',
  status: 'Terjadwal',
  catatan: '',
}

function Calendar({ adminUser, onLogout, onNavigate }) {
  const today = getTodayKey()

  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [schedules, setSchedules] = useState([])
  const [bookings, setBookings] = useState([])
  const [selectedDate, setSelectedDate] = useState(today)
  const [editingId, setEditingId] = useState(null)
  const [formState, setFormState] = useState(EMPTY_FORM)
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        setLoading(true)

        const [scheduleData, bookingData] = await Promise.all([
          fetchSchedules(),
          fetchBookings(),
        ])

        if (active) {
          setSchedules(scheduleData)
          setBookings(bookingData)
        }
      } catch (error) {
        if (active) {
          setFeedback(error.message || 'Gagal memuat data kalender.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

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

      if (!map[item.tanggal]) {
        map[item.tanggal] = []
      }

      map[item.tanggal].push(item)
    }

    return map
  }, [schedules])

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    const totalDays = new Date(year, month + 1, 0).getDate()
    const cells = []

    for (let i = 0; i < firstDay; i++) {
      cells.push({ type: 'empty', key: `empty-${i}` })
    }

    for (let day = 1; day <= totalDays; day++) {
      const dateKey = formatDateKey(year, month, day)
      const items = schedulesByDate[dateKey] || []

      cells.push({
        type: 'day',
        key: dateKey,
        day,
        dateKey,
        items,
        isOccupied: items.length > 0,
      })
    }

    return cells
  }, [year, month, schedulesByDate])

  const monthSummary = useMemo(() => {
    const totalDays = new Date(year, month + 1, 0).getDate()
    let occupiedDays = 0

    for (let day = 1; day <= totalDays; day++) {
      const key = formatDateKey(year, month, day)

      if ((schedulesByDate[key] || []).length > 0) {
        occupiedDays++
      }
    }

    return {
      occupiedDays,
      availableDays: totalDays - occupiedDays,
    }
  }, [year, month, schedulesByDate])

  const selectedDateSchedules = schedulesByDate[selectedDate] || []

  // Booking yang belum memiliki jadwal.
  // Booking yang sedang diedit tetap ditampilkan.
  const availableBookings = bookings.filter((booking) => {
    return !schedules.some((schedule) => {
      return (
        Number(schedule.booking_id) === Number(booking.id) &&
        schedule.id !== editingId
      )
    })
  })

  function resetFormForDate(dateKey) {
    setSelectedDate(dateKey)
    setEditingId(null)
    setFormState({ ...EMPTY_FORM })
    setFeedback('')
  }

  function handleSelectScheduleToEdit(item) {
    setSelectedDate(item.tanggal)
    setEditingId(item.id)

    setFormState({
      booking_id: String(item.booking_id || ''),
      status: item.status || 'Terjadwal',
      catatan: item.catatan || '',
    })

    setFeedback('')
  }

  async function handleFormSubmit(e) {
    e.preventDefault()

    if (!formState.booking_id) {
      setFeedback('Silakan pilih booking terlebih dahulu.')
      return
    }

    const payload = {
      booking_id: Number(formState.booking_id),
      tanggal: selectedDate,
      status: formState.status,
      catatan: formState.catatan.trim(),
    }

    try {
      setSaving(true)
      setFeedback('')

      if (editingId !== null) {
        const updated = await updateSchedule(editingId, payload)

        setSchedules((previous) =>
          previous.map((item) =>
            item.id === editingId ? updated : item
          )
        )

        setFeedback('Jadwal berhasil diperbarui.')
      } else {
        const created = await createSchedule(payload)

        setSchedules((previous) => [...previous, created])

        setFeedback('Jadwal baru berhasil ditambahkan.')
      }

      setEditingId(null)
      setFormState({ ...EMPTY_FORM })
    } catch (error) {
      setFeedback(error.message || 'Gagal menyimpan jadwal.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin menghapus jadwal ini?'
    )

    if (!confirmed) return

    try {
      await deleteSchedule(id)

      setSchedules((previous) =>
        previous.filter((item) => item.id !== id)
      )

      if (editingId === id) {
        setEditingId(null)
        setFormState({ ...EMPTY_FORM })
      }

      setFeedback('Jadwal berhasil dihapus.')
    } catch (error) {
      setFeedback(error.message || 'Gagal menghapus jadwal.')
    }
  }

  return (
    <div className="admin-calendar-page">
      <Navbar
        active="calendar"
        onNavigate={onNavigate}
        adminUser={adminUser}
        onLogout={onLogout}
        subtitle="Kalender Jadwal Admin"
      />

      <div className="calendar-layout">
        <section className="calendar-card">
          <div className="calendar-toolbar">
            <h2>
              {MONTH_NAMES[month]} {year}
            </h2>

            <div className="month-controls">
              <button
                type="button"
                onClick={() =>
                  setCurrentDate(new Date(year, month - 1, 1))
                }
              >
                Bulan Lalu
              </button>

              <button
                type="button"
                onClick={() =>
                  setCurrentDate(new Date(year, month + 1, 1))
                }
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
              Terbooking: {monthSummary.occupiedDays} hari
            </span>
          </div>

          {loading ? (
            <p>Memuat jadwal...</p>
          ) : (
            <div className="calendar-grid">
              {DAYS_HEADER.map((day) => (
                <div key={day} className="calendar-day-header">
                  {day}
                </div>
              ))}

              {calendarCells.map((cell) => {
                if (cell.type === 'empty') {
                  return (
                    <div
                      key={cell.key}
                      className="calendar-cell empty-cell"
                    />
                  )
                }

                const isSelected = cell.dateKey === selectedDate

                const cellStatusClass = cell.isOccupied
                  ? 'cell-booked'
                  : 'cell-available'

                return (
                  <button
                    key={cell.key}
                    type="button"
                    className={`calendar-cell ${cellStatusClass} ${
                      isSelected ? 'cell-selected' : ''
                    }`}
                    onClick={() => resetFormForDate(cell.dateKey)}
                  >
                    <div className="cell-top">
                      <span className="cell-date-num">
                        {cell.day}
                      </span>

                      <span className="cell-tag">
                        {cell.isOccupied ? 'Terbooking' : 'Kosong'}
                      </span>
                    </div>

                    {cell.items.length > 0 && (
                      <div className="cell-events">
                        {cell.items.slice(0, 2).map((event) => (
                          <div
                            key={event.id}
                            className="cell-event-preview"
                          >
                            {event.judul_event}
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

          {feedback && (
            <p className="info-text">{feedback}</p>
          )}

          <div className="day-schedule-list">
            <h4>Daftar Jadwal di Tanggal Ini</h4>

            {selectedDateSchedules.length === 0 ? (
              <p className="empty-hint">
                Tanggal ini masih{' '}
                <strong>Kosong (Tersedia)</strong>.
                Pilih booking untuk menambahkan jadwal.
              </p>
            ) : (
              selectedDateSchedules.map((item) => (
                <div key={item.id} className="schedule-item">
                  <div className="schedule-item-head">
                    <strong>{item.judul_event}</strong>

                    <span className={`badge-${item.status}`}>
                      {item.status}
                    </span>
                  </div>

                  <p>
                    Klien: {item.klien} | Paket: {item.paket}
                  </p>

                  {item.lokasi && (
                    <p>Lokasi: {item.lokasi}</p>
                  )}

                  {item.catatan && (
                    <p className="schedule-note">
                      Catatan: {item.catatan}
                    </p>
                  )}

                  <div className="schedule-actions">
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectScheduleToEdit(item)
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <hr />

          <form
            onSubmit={handleFormSubmit}
            className="schedule-form"
          >
            <h4>
              {editingId !== null
                ? 'Edit Jadwal'
                : 'Tambah Jadwal'}
            </h4>

            <div className="form-group">
              <label htmlFor="sched-date">Tanggal</label>

              <input
                id="sched-date"
                type="date"
                value={selectedDate}
                onChange={(e) =>
                  setSelectedDate(e.target.value)
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="sched-booking">
                Pilih Booking
              </label>

              <select
                id="sched-booking"
                value={formState.booking_id}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    booking_id: e.target.value,
                  })
                }
                required
              >
                <option value="">-- Pilih Booking --</option>

                {availableBookings.map((booking) => (
                  <option
                    key={booking.id}
                    value={booking.id}
                  >
                    {booking.kode_booking} - {booking.nama_event}
                    {' | '}
                    {booking.pelanggan}
                  </option>
                ))}
              </select>

              {availableBookings.length === 0 && (
                <small>
                  Tidak ada booking lain yang tersedia untuk
                  dijadwalkan.
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="sched-status">Status Jadwal</label>

              <select
                id="sched-status"
                value={formState.status}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    status: e.target.value,
                  })
                }
              >
                <option value="Terjadwal">Terjadwal</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sched-note">Catatan</label>

              <input
                id="sched-note"
                type="text"
                placeholder="Catatan tambahan admin"
                value={formState.catatan}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    catatan: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-submit-row">
              <button
                type="submit"
                disabled={saving || loading}
              >
                {saving
                  ? 'Menyimpan...'
                  : editingId !== null
                    ? 'Simpan Perubahan'
                    : 'Simpan Jadwal'}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setFormState({ ...EMPTY_FORM })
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
