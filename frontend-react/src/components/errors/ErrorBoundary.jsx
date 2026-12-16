import { Component } from 'react'
import ErrorPage from './ErrorPage'

/**
 * Penangkap error render React.
 * Hanya mencatat ke console; stack trace tidak pernah ditampilkan ke pengguna.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    // Catat untuk debugging developer, bukan untuk ditampilkan di UI.
    console.error('Error tak terduga di aplikasi Eventify:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          status={500}
          description="An unexpected application error occurred."
          onRetry={() => window.location.reload()}
        />
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
