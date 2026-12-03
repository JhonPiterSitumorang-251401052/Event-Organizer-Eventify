import { useState } from 'react'
import { loginAdmin } from '../services/scheduleService'

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)
    try {
      const session = await loginAdmin(email, password)
      onLoginSuccess(session)
    } catch (err) {
      setErrorMsg(err.message || 'Gagal login admin.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <h1 className="logo">
          <span className="logo-event">Event</span>
          <span className="logo-ify">ify</span>
        </h1>
        <p className="login-subtitle">Admin Dashboard</p>

        <hr />

        <h2>Login Admin</h2>
        <p className="login-description">
          Masuk sebagai admin untuk mengecek dan mengatur jadwal kosong atau terbooking.
        </p>

        {errorMsg && <p className="error-text">{errorMsg}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              placeholder="Masukkan email admin"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Memproses...' : 'Login'}
          </button>
        </form>

        <p className="login-footer">© 2026 Eventify</p>
      </div>
    </div>
  )
}

export default Login