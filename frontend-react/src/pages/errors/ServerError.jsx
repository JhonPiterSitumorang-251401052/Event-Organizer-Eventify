import ErrorPage from '../../components/errors/ErrorPage'

/** Halaman 500: error server / kegagalan tak terduga (retry = reload). */
function ServerError() {
  return <ErrorPage status={500} />
}

export default ServerError
