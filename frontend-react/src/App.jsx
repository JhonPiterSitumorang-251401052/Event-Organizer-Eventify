import { useEffect, useState } from 'react'
import './App.css'
import Login from './pages/Login'
import Calendar from './pages/Calendar'
import { getAdminSession, setAdminSession } from './services/scheduleService'

function App() {
  const [adminUser, setAdminUser] = useState(null)

  useEffect(() => {
    const existing = getAdminSession()
    if (existing?.role === 'admin') {
      setAdminUser(existing)
    }
  }, [])

  const handleLogout = () => {
    setAdminSession(null)
    setAdminUser(null)
  }

  if (!adminUser || adminUser.role !== 'admin') {
    return <Login onLoginSuccess={(session) => setAdminUser(session)} />
  }

  return <Calendar adminUser={adminUser} onLogout={handleLogout} />
}

export default App