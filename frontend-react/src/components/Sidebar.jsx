/**
 * Navigasi samping (drawer) untuk layar sempit.
 *
 * Tampilan desktop tetap memakai topbar seperti versi sebelumnya;
 * sidebar ini hanya muncul lewat tombol hamburger di bawah lebar 900px
 * supaya 6 menu admin tidak menumpuk di mobile.
 *
 * Props:
 *  - open        : apakah drawer terbuka
 *  - active      : id halaman aktif
 *  - items       : daftar menu [{ id, label }]
 *  - onNavigate  : pindah halaman (otomatis menutup drawer)
 *  - onClose     : tutup drawer
 *  - adminUser   : sesi admin
 *  - onLogout    : callback logout
 */
function Sidebar({ open, active, items = [], onNavigate, onClose, adminUser, onLogout }) {
  return (
    <>
      <div
        className={`admin-sidebar-backdrop ${open ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`admin-sidebar ${open ? 'is-open' : ''}`}
        aria-hidden={!open}
      >
        <div className="admin-sidebar-head">
          <h2 className="logo">
            <span className="logo-event">Event</span>
            <span className="logo-ify">ify</span>
          </h2>
          <button
            type="button"
            className="admin-sidebar-close"
            aria-label="Tutup menu navigasi"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-sidebar-link ${item.id === active ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <span className="admin-badge">{adminUser?.email || 'Admin'}</span>
          <button
            type="button"
            className="btn-logout"
            onClick={() => {
              onClose()
              onLogout()
            }}
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
