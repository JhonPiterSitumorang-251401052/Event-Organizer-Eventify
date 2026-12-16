import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import './App.css'
import ErrorBoundary from './components/errors/ErrorBoundary'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Booking from './pages/Booking'
import Calendar from './pages/Calendar'
import Packages from './pages/Packages'
import Services from './pages/Services'
import Portfolio from './pages/Portfolio'
import Forbidden from './pages/errors/Forbidden'
import NotFound from './pages/errors/NotFound'
import Unauthorized from './pages/errors/Unauthorized'

import {
  getAdminSession,
  setAdminSession,
} from './services/scheduleService'
import { UNAUTHORIZED_EVENT } from './services/httpError'

/**
 * Isi aplikasi (di dalam BrowserRouter supaya boleh memakai useNavigate).
 * Navigasi sekarang berbasis URL, tetapi kontrak Navbar/Sidebar/pages tetap:
 * onNavigate(id) memetakan id halaman ke path '/...'.
 */
function AppRoutes() {
  const navigate = useNavigate()

  // Sesi admin dari localStorage; hanya sesi dengan role 'admin' yang dipakai.
  const [adminUser, setAdminUser] = useState(() => {
    const existing = getAdminSession()
    return existing?.role === 'admin' ? existing : null
  })

  // true = tampilkan halaman 401 terpusat (token ditolak / sesi kedaluwarsa).
  const [sessionExpired, setSessionExpired] = useState(false)

  useEffect(() => {
    const handleUnauthorized = () => {
      // Event ini HANYA dipancarkan oleh apiFetch (bukan scheduleService),
      // jadi 401 dari endpoint login tidak akan pernah masuk ke alur ini.
      setAdminSession(null)
      setAdminUser(null)
      setSessionExpired(true)
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const handleLoginSuccess = (session) => {
    setAdminSession(session)
    setAdminUser(session)
    navigate('/', { replace: true })
  }

  const handleLogout = () => {
    setAdminSession(null)
    setAdminUser(null)
    navigate('/login', { replace: true })
  }

  // Kontrak lama: pages/Navbar/Sidebar memanggil onNavigate('calendar') dst.
  const handleNavigate = (id) => {
    navigate(id === 'dashboard' ? '/' : `/${id}`)
  }

  const isAdmin = Boolean(adminUser) && adminUser.role === 'admin'

  const pageProps = {
    adminUser,
    onLogout: handleLogout,
    onNavigate: handleNavigate,
  }

  // Penjaga rute: belum login -> /login; login tetapi bukan admin -> 403.
  const protect = (element) => {
    if (!adminUser) return <Navigate to="/login" replace />
    if (adminUser.role !== 'admin') return <Forbidden />
    return element
  }

  if (sessionExpired) {
    return <Unauthorized onDismiss={() => setSessionExpired(false)} />
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAdmin ? (
            <Navigate to="/" replace />
          ) : (
            <Login onLoginSuccess={handleLoginSuccess} />
          )
        }
      />

      <Route path="/" element={protect(<Dashboard {...pageProps} />)} />
      <Route path="/booking" element={protect(<Booking {...pageProps} />)} />
      <Route path="/calendar" element={protect(<Calendar {...pageProps} />)} />
      <Route path="/packages" element={protect(<Packages {...pageProps} />)} />
      <Route path="/services" element={protect(<Services {...pageProps} />)} />
      <Route path="/portfolio" element={protect(<Portfolio {...pageProps} />)} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
