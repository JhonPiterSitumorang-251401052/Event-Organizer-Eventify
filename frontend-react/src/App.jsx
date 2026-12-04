import { useEffect, useState } from 'react'
import './App.css'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Booking from './pages/Booking'
import Calendar from './pages/Calendar'
import Packages from './pages/Packages'
import Services from './pages/Services'
import Portfolio from './pages/Portfolio'

import {
  getAdminSession,
  setAdminSession,
} from './services/scheduleService'

function App() {
  const [adminUser, setAdminUser] = useState(null)
  const [activePage, setActivePage] = useState('dashboard')

  useEffect(() => {
    const existing = getAdminSession()

    if (existing?.role === 'admin') {
      setAdminUser(existing)
    }
  }, [])

  const handleLoginSuccess = (session) => {
    setAdminSession(session)
    setAdminUser(session)
    setActivePage('dashboard')
  }

  const handleLogout = () => {
    setAdminSession(null)
    setAdminUser(null)
    setActivePage('dashboard')
  }

  if (!adminUser || adminUser.role !== 'admin') {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }

  const pageProps = {
    adminUser,
    onLogout: handleLogout,
    onNavigate: setActivePage,
  }

  if (activePage === 'booking') {
    return <Booking {...pageProps} />
  }

  if (activePage === 'calendar') {
    return <Calendar {...pageProps} />
  }

  if (activePage === 'packages') {
    return <Packages {...pageProps} />
  }

  if (activePage === 'services') {
    return <Services {...pageProps} />
  }

  if (activePage === 'portfolio') {
    return <Portfolio {...pageProps} />
  }

  return <Dashboard {...pageProps} />
}

export default App
