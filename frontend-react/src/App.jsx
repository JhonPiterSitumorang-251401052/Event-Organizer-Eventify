import { useState } from 'react'
import './App.css'

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()
    alert('Login belum terhubung ke database.')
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
          Silakan masukkan email dan password Anda.
        </p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Masukkan email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit">Login</button>
        </form>

        <p className="login-footer">
          © 2026 Eventify
        </p>
      </div>
    </div>
  )
}

export default App
