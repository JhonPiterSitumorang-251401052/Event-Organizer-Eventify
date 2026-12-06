import { useState } from 'react'
import Sidebar from './Sidebar'

/**
 * Topbar admin yang dipakai di seluruh halaman dashboard
 * (Dashboard, Booking, Kalender, Paket, Layanan, Portofolio).
 *
 * Props:
 *  - active      : id halaman yang sedang aktif ('dashboard' | 'booking' | ...)
 *  - onNavigate  : callback untuk pindah halaman
 *  - adminUser   : objek sesi admin ({ email, nama, role })
 *  - onLogout    : callback logout
 *  - subtitle    : teks kecil di bawah logo Eventify
 */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'booking', label: 'Booking' },
  { id: 'calendar', label: 'Kalender' },
  { id: 'packages', label: 'Paket' },
  { id: 'services', label: 'Layanan' },
  { id: 'portfolio', label: 'Portofolio' },
]

function Navbar({ active, onNavigate, adminUser, onLogout, subtitle }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const goTo = (id) => {
    setSidebarOpen(false)
    onNavigate(id)
  }

  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="logo">
            <span className="logo-event">Event</span>
            <span className="logo-ify">ify</span>
          </h1>
          <span className="login-subtitle">{subtitle || 'Admin Dashboard'}</span>
        </div>

        <button
          type="button"
          className="admin-menu-toggle"
          aria-label="Buka menu navigasi"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen(true)}
        >
          &#9776;
        </button>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-link ${item.id === active ? 'active' : ''}`}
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

      <Sidebar
        open={sidebarOpen}
        active={active}
        items={NAV_ITEMS}
        adminUser={adminUser}
        onNavigate={goTo}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
      />
    </>
  )
}

export default Navbar
