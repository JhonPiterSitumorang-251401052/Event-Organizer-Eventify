import { useNavigate } from 'react-router-dom'
import ErrorPage from '../../components/errors/ErrorPage'
import { setAdminSession } from '../../services/scheduleService'

/** Halaman 403: sudah login tetapi bukan admin / tidak punya izin. */
function Forbidden() {
  const navigate = useNavigate()

  const handleHome = () => {
    setAdminSession(null)
    navigate('/login', { replace: true })
  }

  return <ErrorPage status={403} onHome={handleHome} />
}

export default Forbidden
