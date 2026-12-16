import ErrorPage from '../../components/errors/ErrorPage'

/** Rute tidak dikenal / URL salah. */
function NotFound() {
  return <ErrorPage status={404} />
}

export default NotFound
