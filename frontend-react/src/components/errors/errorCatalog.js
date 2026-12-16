/**
 * Katalog halaman error.
 *
 * Setiap entri berisi judul (persis sesuai pesan standar HTTP), deskripsi
 * singkat bahasa Inggris, dan tombol mana yang ditampilkan:
 * 'home' | 'back' | 'retry' | 'support'.
 */
export const ERROR_CATALOG = {
  400: {
    status: 400,
    title: 'Invalid Request',
    description: 'The request could not be understood by the server due to invalid syntax.',
    buttons: ['home', 'back'],
  },
  401: {
    status: 401,
    title: 'Authentication Required',
    description: 'You need to sign in before accessing this resource.',
    buttons: ['home', 'back'],
  },
  403: {
    status: 403,
    title: 'Access Forbidden',
    description: 'You do not have permission to access this resource.',
    buttons: ['home', 'back'],
  },
  404: {
    status: 404,
    title: 'Page Not Found',
    description: 'The page you are looking for does not exist or has been moved.',
    buttons: ['home', 'back', 'support'],
  },
  405: {
    status: 405,
    title: 'Method Not Allowed',
    description: 'The request method is not supported for this resource.',
    buttons: ['home', 'back'],
  },
  408: {
    status: 408,
    title: 'Request Timeout',
    description: 'The server timed out waiting for your request. Please try again.',
    buttons: ['back', 'retry', 'support'],
  },
  409: {
    status: 409,
    title: 'Request Conflict',
    description: 'The request conflicts with the current state of the resource.',
    buttons: ['home', 'back'],
  },
  422: {
    status: 422,
    title: 'Unprocessable Content',
    description: 'The request was well-formed but could not be processed.',
    buttons: ['home', 'back'],
  },
  429: {
    status: 429,
    title: 'Too Many Requests',
    description: 'You have sent too many requests. Please wait a moment and try again.',
    buttons: ['back', 'retry', 'support'],
  },
  500: {
    status: 500,
    title: 'Internal Server Error',
    description: 'Something went wrong on our side. Please try again later.',
    buttons: ['home', 'retry', 'support'],
  },
  502: {
    status: 502,
    title: 'Bad Gateway',
    description: 'The server received an invalid response from an upstream service.',
    buttons: ['home', 'retry', 'support'],
  },
  503: {
    status: 503,
    title: 'Service Temporarily Unavailable',
    description: 'The service is temporarily unavailable. Please try again shortly.',
    buttons: ['home', 'retry', 'support'],
  },
  504: {
    status: 504,
    title: 'Gateway Timeout',
    description: 'The upstream service took too long to respond. Please try again.',
    buttons: ['home', 'retry', 'support'],
  },
  505: {
    status: 505,
    title: 'HTTP Version Not Supported',
    description: 'The server does not support the HTTP protocol version used in the request.',
    buttons: ['home', 'back', 'support'],
  },
}

/** Entri cadangan untuk kode status yang tidak dikenal. */
const GENERIC_ERROR = ERROR_CATALOG[500]

/**
 * Ambil entri katalog untuk sebuah status.
 * @param {number} status
 * @returns {(typeof ERROR_CATALOG)[number]}
 */
export function getErrorEntry(status) {
  const code = Number(status)
  return ERROR_CATALOG[code] || GENERIC_ERROR
}
