import { useNavigate } from 'react-router-dom'
import ErrorPage from '../../components/errors/ErrorPage'
import { setAdminSession } from '../../services/scheduleService'

/**
 * Halaman 401 terpusat: tampil saat sesi/token admin ditolak backend.
 * @param {{ onDismiss?: Function }} props onDismiss dipanggil untuk menutup
 *        tampilan sesi berakhir di App.
 */
function Unauthorized({ onDismiss }) {
  const navigate = useNavigate()

  const dismiss = () => {
    setAdminSession(null)
    onDismiss?.()
  }

  const handleHome = () => {
    dismiss()
    navigate('/login', { replace: true })
  }

  const handleBack = () => {
    dismiss()
    if (window.history.length > 1) window.history.back()
    else navigate('/login', { replace: true })
  }

  return <ErrorPage status={401} onHome={handleHome} onBack={handleBack} />
}

export default Unauthorized
