import { getErrorEntry } from './errorCatalog'
import '../../styles/errors.css'

/**
 * Ikon inline per kategori status. Tidak memakai file eksternal.
 * @param {{ status: number }} props
 */
function StatusIcon({ status }) {
  const common = {
    width: 30,
    height: 30,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  // 401/403: gembok (akses ditolak / perlu login)
  if (status === 401 || status === 403) {
    return (
      <svg {...common}>
        <rect x="4" y="10" width="16" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <circle cx="12" cy="15" r="1.4" />
      </svg>
    )
  }

  // 404: kaca pembesar (halaman tidak ditemukan)
  if (status === 404) {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="6" />
        <path d="m20 20-4.2-4.2" />
      </svg>
    )
  }

  // 408/429: jam (timeout / terlalu banyak request)
  if (status === 408 || status === 429) {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 7v5l3 2" />
      </svg>
    )
  }

  // 5xx: steker (masalah di server)
  if (status >= 500) {
    return (
      <svg {...common}>
        <path d="M9 7V3" />
        <path d="M15 7V3" />
        <path d="M6 7h12v4a6 6 0 0 1-12 0V7Z" />
        <path d="M12 17v4" />
      </svg>
    )
  }

  // 4xx lainnya: segitiga peringatan
  return (
    <svg {...common}>
      <path d="M12 3 2.8 20h18.4L12 3Z" />
      <path d="M12 9v5" />
      <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

/**
 * Halaman error tunggal yang dipakai ulang untuk semua kode status.
 *
 * Sengaja berdiri sendiri (tanpa Navbar/Sidebar) dan tidak memakai hook router,
 * supaya tetap bisa dirender di luar konteks Router (mis. dari ErrorBoundary).
 * Handler bawaan hanya memakai API browser biasa.
 *
 * @param {object} props
 * @param {number} [props.status=500]
 * @param {string} [props.title] override judul dari katalog
 * @param {string} [props.description] override deskripsi dari katalog
 * @param {string} [props.detail] teks kecil tambahan (opsional)
 * @param {Function} [props.onHome] aksi tombol "Back to Home"
 * @param {Function} [props.onBack] aksi tombol "Go Back"
 * @param {Function} [props.onRetry] aksi tombol "Try Again"
 * @param {string} [props.supportHref]
 */
function ErrorPage({
  status = 500,
  title,
  description,
  detail,
  onHome,
  onBack,
  onRetry,
  supportHref = 'mailto:support@eventify.example',
}) {
  const entry = getErrorEntry(status)
  const buttons = entry.buttons || []

  // Handler bawaan tidak boleh bergantung pada router.
  const handleHome =
    onHome ||
    (() => {
      window.location.href = '/'
    })

  const handleBack =
    onBack ||
    (() => {
      if (window.history.length > 1) window.history.back()
      else window.location.href = '/'
    })

  const handleRetry = onRetry || (() => window.location.reload())

  return (
    <main className="error-page" role="alert">
      <section className="error-card">
        <div className="logo error-logo">
          <span className="logo-event">Event</span>
          <span className="logo-ify">ify</span>
        </div>

        <div className="error-icon">
          <StatusIcon status={status} />
        </div>

        <p className="error-code">{status}</p>
        <h1 className="error-title">{title || entry.title}</h1>
        <p className="error-description">{description || entry.description}</p>
        {detail && <p className="error-detail">{detail}</p>}

        <div className="error-actions">
          {buttons.includes('home') && (
            <button type="button" className="error-btn error-btn-primary" onClick={handleHome}>
              Back to Home
            </button>
          )}
          {buttons.includes('back') && (
            <button type="button" className="error-btn error-btn-secondary" onClick={handleBack}>
              Go Back
            </button>
          )}
          {buttons.includes('retry') && (
            <button type="button" className="error-btn error-btn-tertiary" onClick={handleRetry}>
              Try Again
            </button>
          )}
        </div>

        {buttons.includes('support') && (
          <a className="error-support-link" href={supportHref}>
            Contact Support
          </a>
        )}
      </section>
    </main>
  )
}

export default ErrorPage
