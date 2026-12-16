'use strict'

/**
 * Katalog terpusat kode status HTTP yang dipakai Eventify.
 *
 * Setiap entri berisi:
 * - status      : kode numerik
 * - title       : judul bahasa Inggris (sesuai penugasan / reason phrase standar)
 * - description : satu kalimat bahasa Inggris tentang arti kode
 * - category    : 'client' (4xx) atau 'server' (5xx)
 * - reachable   : catatan singkat apakah kode bisa muncul secara organik
 *                 di aplikasi ini, atau hanya lewat simulasi/infrastruktur
 */
const ERROR_CATALOG = {
  400: {
    status: 400,
    title: 'Invalid Request',
    description: 'The server cannot process the request because it is malformed or fails validation.',
    category: 'client',
    reachable: 'Organic: invalid JSON body, failed field validation.',
  },
  401: {
    status: 401,
    title: 'Authentication Required',
    description: 'The request lacks valid authentication credentials for the target resource.',
    category: 'client',
    reachable: 'Organic: missing/invalid JWT, wrong login credentials.',
  },
  402: {
    status: 402,
    title: 'Payment Required',
    description: 'The requested resource requires payment before it can be accessed.',
    category: 'client',
    reachable: 'Documentation only: no payment gate in the backend.',
  },
  403: {
    status: 403,
    title: 'Access Forbidden',
    description: 'The server understood the request but refuses to authorize it.',
    category: 'client',
    reachable: 'Organic: valid token with a non-admin role.',
  },
  404: {
    status: 404,
    title: 'Page Not Found',
    description: 'The server cannot find the requested resource or endpoint.',
    category: 'client',
    reachable: 'Organic: unknown endpoint or missing record.',
  },
  405: {
    status: 405,
    title: 'Method Not Allowed',
    description: 'The request method is known by the server but is not supported by the target resource.',
    category: 'client',
    reachable: 'Organic: HTTP method not registered for a route.',
  },
  406: {
    status: 406,
    title: 'Not Acceptable',
    description: 'The server cannot produce a response matching the Accept header sent by the client.',
    category: 'client',
    reachable: 'Organic: Accept header neither JSON nor HTML.',
  },
  407: {
    status: 407,
    title: 'Proxy Authentication Required',
    description: 'The client must first authenticate itself with the proxy.',
    category: 'client',
    reachable: 'Infrastructure/documentation: handled by an upstream proxy, not this app.',
  },
  408: {
    status: 408,
    title: 'Request Timeout',
    description: 'The server timed out waiting for the request to complete.',
    category: 'client',
    reachable: 'Organic: request exceeds REQUEST_TIMEOUT_MS.',
  },
  409: {
    status: 409,
    title: 'Request Conflict',
    description: 'The request conflicts with the current state of the target resource.',
    category: 'client',
    reachable: 'Organic: unique/foreign key violation (pg 23505/23503).',
  },
  410: {
    status: 410,
    title: 'Gone',
    description: 'The target resource is no longer available and will not be available again.',
    category: 'client',
    reachable: 'Documentation only: no hard-deleted permanent resource.',
  },
  411: {
    status: 411,
    title: 'Length Required',
    description: 'The server refuses the request because it lacks a Content-Length header.',
    category: 'client',
    reachable: 'Organic: POST/PUT/PATCH without Content-Length or Transfer-Encoding.',
  },
  412: {
    status: 412,
    title: 'Precondition Failed',
    description: 'One or more conditions in the request header fields evaluated to false.',
    category: 'client',
    reachable: 'Documentation only: no conditional request handling.',
  },
  413: {
    status: 413,
    title: 'Content Too Large',
    description: 'The request body is larger than the server is willing or able to process.',
    category: 'client',
    reachable: 'Organic: JSON body over 100kb or upload over 5MB.',
  },
  414: {
    status: 414,
    title: 'URI Too Long',
    description: 'The request target is longer than the server is willing to interpret.',
    category: 'client',
    reachable: 'Organic: URL longer than 2048 characters.',
  },
  415: {
    status: 415,
    title: 'Unsupported Media Type',
    description: 'The request body is in a format the server does not support.',
    category: 'client',
    reachable: 'Organic: non JSON/multipart body or non-image upload.',
  },
  416: {
    status: 416,
    title: 'Range Not Satisfiable',
    description: 'The range requested by the client cannot be satisfied by the resource.',
    category: 'client',
    reachable: 'Organic: unsatisfiable Range header on a static upload.',
  },
  417: {
    status: 417,
    title: 'Expectation Failed',
    description: 'The expectation indicated by the Expect header cannot be met by the server.',
    category: 'client',
    reachable: 'Native/organic: unsupported Expect header (handled by Node, guarded by the app).',
  },
  418: {
    status: 418,
    title: "I'm a Teapot",
    description: 'The server is a teapot and cannot brew coffee.',
    category: 'client',
    reachable: 'Documentation only: joke code.',
  },
  421: {
    status: 421,
    title: 'Misdirected Request',
    description: 'The request was directed at a server that cannot produce a response for it.',
    category: 'client',
    reachable: 'Infrastructure/documentation: relevant with connection reuse.',
  },
  422: {
    status: 422,
    title: 'Unprocessable Content',
    description: 'The request is well-formed but contains semantically invalid content.',
    category: 'client',
    reachable: 'Organic: enum/format validation on schedules and services.',
  },
  423: {
    status: 423,
    title: 'Locked',
    description: 'The target resource is locked.',
    category: 'client',
    reachable: 'Documentation only: no locking in this app.',
  },
  424: {
    status: 424,
    title: 'Failed Dependency',
    description: 'The request failed because a previous request it depended on failed.',
    category: 'client',
    reachable: 'Documentation only: no transactional dependencies.',
  },
  425: {
    status: 425,
    title: 'Too Early',
    description: 'The server is unwilling to risk processing a request that might be replayed.',
    category: 'client',
    reachable: 'Documentation only: no replay protection.',
  },
  426: {
    status: 426,
    title: 'Upgrade Required',
    description: 'The client must switch to a different protocol such as TLS.',
    category: 'client',
    reachable: 'Documentation only: no protocol upgrade requirement.',
  },
  428: {
    status: 428,
    title: 'Precondition Required',
    description: 'The origin server requires the request to be conditional.',
    category: 'client',
    reachable: 'Documentation only: no conditional request handling.',
  },
  429: {
    status: 429,
    title: 'Too Many Requests',
    description: 'The client has sent too many requests in a given amount of time.',
    category: 'client',
    reachable: 'Organic: rate limiter (login limiter is the easy trigger).',
  },
  431: {
    status: 431,
    title: 'Request Header Fields Too Large',
    description: 'The request header fields are too large for the server to process.',
    category: 'client',
    reachable: 'Native: Node rejects oversized headers before Express.',
  },
  451: {
    status: 451,
    title: 'Unavailable For Legal Reasons',
    description: 'The resource is unavailable for legal reasons.',
    category: 'client',
    reachable: 'Documentation only: no legal blocking in this app.',
  },
  500: {
    status: 500,
    title: 'Internal Server Error',
    description: 'The server encountered an unexpected condition that prevented it from fulfilling the request.',
    category: 'server',
    reachable: 'Organic: unhandled exception (see /api/_debug/error).',
  },
  501: {
    status: 501,
    title: 'Not Implemented',
    description: 'The server does not support the functionality required to fulfill the request.',
    category: 'server',
    reachable: 'Documentation only: no unimplemented required feature.',
  },
  502: {
    status: 502,
    title: 'Bad Gateway',
    description: 'The server received an invalid response from an upstream server.',
    category: 'server',
    reachable: 'Infrastructure/documentation: depends on an upstream proxy.',
  },
  503: {
    status: 503,
    title: 'Service Temporarily Unavailable',
    description: 'The server is temporarily unable to handle the request, usually due to maintenance or overload.',
    category: 'server',
    reachable: 'Organic: database unreachable.',
  },
  504: {
    status: 504,
    title: 'Gateway Timeout',
    description: 'The server did not receive a timely response from an upstream server.',
    category: 'server',
    reachable: 'Infrastructure: pg statement timeout / upstream delay.',
  },
  505: {
    status: 505,
    title: 'HTTP Version Not Supported',
    description: 'The server does not support the HTTP protocol version used in the request.',
    category: 'server',
    reachable: 'Native/documented: Node accepts HTTP/2.0 tokens on an HTTP/1 socket; HTTP/1.2 gets 400.',
  },
  506: {
    status: 506,
    title: 'Variant Also Negotiates',
    description: 'Content negotiation for the request results in a circular reference.',
    category: 'server',
    reachable: 'Documentation only: no content negotiation variants.',
  },
  507: {
    status: 507,
    title: 'Insufficient Storage',
    description: 'The server is unable to store the representation needed to complete the request.',
    category: 'server',
    reachable: 'Infrastructure: disk full (ENOSPC) during upload.',
  },
  508: {
    status: 508,
    title: 'Loop Detected',
    description: 'The server detected an infinite loop while processing the request.',
    category: 'server',
    reachable: 'Documentation only: no WebDAV collection processing.',
  },
  510: {
    status: 510,
    title: 'Not Extended',
    description: 'Further extensions to the request are required for the server to fulfill it.',
    category: 'server',
    reachable: 'Documentation only: no extension negotiation.',
  },
  511: {
    status: 511,
    title: 'Network Authentication Required',
    description: 'The client needs to authenticate to gain network access.',
    category: 'server',
    reachable: 'Infrastructure/documentation: captive portal scenario.',
  },
}

/** Pesan default bahasa Indonesia (dipakai oleh factory dan UI). */
const DEFAULT_MESSAGES = {
  400: 'Permintaan tidak valid.',
  401: 'Autentikasi diperlukan. Silakan login terlebih dahulu.',
  402: 'Pembayaran diperlukan untuk mengakses sumber daya ini.',
  403: 'Anda tidak memiliki izin untuk mengakses sumber daya ini.',
  404: 'Halaman yang diminta tidak ditemukan.',
  405: 'Metode permintaan tidak diizinkan untuk endpoint ini.',
  406: 'Format yang diminta tidak dapat diproses server.',
  407: 'Autentikasi proxy diperlukan.',
  408: 'Permintaan melebihi batas waktu.',
  409: 'Permintaan bertentangan dengan kondisi data saat ini.',
  410: 'Sumber daya yang diminta sudah tidak tersedia.',
  411: 'Header Content-Length wajib dikirim.',
  412: 'Prasyarat permintaan tidak terpenuhi.',
  413: 'Ukuran permintaan terlalu besar.',
  414: 'URL permintaan terlalu panjang.',
  415: 'Tipe media tidak didukung.',
  416: 'Rentang data yang diminta tidak dapat dipenuhi.',
  417: 'Harapan header Expect tidak didukung.',
  418: 'Saya teko, bukan server kopi.',
  421: 'Permintaan salah diarahkan ke server ini.',
  422: 'Data permintaan tidak dapat diproses.',
  423: 'Sumber daya sedang terkunci.',
  424: 'Permintaan gagal karena dependensi sebelumnya gagal.',
  425: 'Permintaan dikirim terlalu dini. Coba lagi nanti.',
  426: 'Protokol harus ditingkatkan (upgrade) terlebih dahulu.',
  428: 'Header prasyarat wajib dikirim.',
  429: 'Terlalu banyak permintaan.',
  431: 'Ukuran header permintaan terlalu besar.',
  451: 'Sumber daya tidak tersedia karena alasan hukum.',
  500: 'Terjadi kesalahan pada server internal. Silakan coba lagi nanti.',
  501: 'Fitur belum diimplementasikan.',
  502: 'Respons tidak valid dari server upstream.',
  503: 'Layanan sementara tidak tersedia. Silakan coba lagi.',
  504: 'Gateway melebihi batas waktu.',
  505: 'Versi HTTP tidak didukung.',
  506: 'Negosiasi konten menghasilkan konflik internal.',
  507: 'Penyimpanan server tidak mencukupi.',
  508: 'Terdeteksi perulangan tak terbatas.',
  510: 'Ekstensi tambahan diperlukan.',
  511: 'Autentikasi jaringan diperlukan.',
}

/** Slug UPPER_SNAKE untuk setiap kode status (dipakai frontend/log). */
const CODE_SLUGS = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  402: 'PAYMENT_REQUIRED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  405: 'METHOD_NOT_ALLOWED',
  406: 'NOT_ACCEPTABLE',
  407: 'PROXY_AUTHENTICATION_REQUIRED',
  408: 'REQUEST_TIMEOUT',
  409: 'CONFLICT',
  410: 'GONE',
  411: 'LENGTH_REQUIRED',
  412: 'PRECONDITION_FAILED',
  413: 'PAYLOAD_TOO_LARGE',
  414: 'URI_TOO_LONG',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  416: 'RANGE_NOT_SATISFIABLE',
  417: 'EXPECTATION_FAILED',
  418: 'IM_A_TEAPOT',
  421: 'MISDIRECTED_REQUEST',
  422: 'UNPROCESSABLE_CONTENT',
  423: 'LOCKED',
  424: 'FAILED_DEPENDENCY',
  425: 'TOO_EARLY',
  426: 'UPGRADE_REQUIRED',
  428: 'PRECONDITION_REQUIRED',
  429: 'TOO_MANY_REQUESTS',
  431: 'REQUEST_HEADER_FIELDS_TOO_LARGE',
  451: 'UNAVAILABLE_FOR_LEGAL_REASONS',
  500: 'INTERNAL_SERVER_ERROR',
  501: 'NOT_IMPLEMENTED',
  502: 'BAD_GATEWAY',
  503: 'SERVICE_UNAVAILABLE',
  504: 'GATEWAY_TIMEOUT',
  505: 'HTTP_VERSION_NOT_SUPPORTED',
  506: 'VARIANT_ALSO_NEGOTIATES',
  507: 'INSUFFICIENT_STORAGE',
  508: 'LOOP_DETECTED',
  510: 'NOT_EXTENDED',
  511: 'NETWORK_AUTHENTICATION_REQUIRED',
}

/**
 * Error HTTP dengan status, kode slug, pesan aman untuk pengguna, dan
 * detail opsional. `expose` menentukan apakah `details` boleh dikirim ke klien.
 */
class HttpError extends Error {
  constructor(status, message, options = {}) {
    const valid =
      Number.isInteger(status) && ERROR_CATALOG[status] ? status : 500
    const entry = ERROR_CATALOG[valid]
    const fallback = DEFAULT_MESSAGES[valid] || entry.title

    super(message || options.message || fallback)

    this.name = 'HttpError'
    this.status = valid
    this.code = options.code || CODE_SLUGS[valid] || 'ERROR'
    this.details = options.details
    this.retryAfter = options.retryAfter
    this.expose =
      options.expose !== undefined ? options.expose : valid < 500

    if (Error.captureStackTrace) Error.captureStackTrace(this, HttpError)
  }
}

/**
 * Membuat factory untuk satu kode status.
 * Semua factory menerima (message?, options?) dan memakai pesan katalog
 * bahasa Indonesia bila message tidak diberikan.
 */
function buatFactory(status) {
  return function factory(message, options) {
    return new HttpError(status, message, options)
  }
}

const badRequest = buatFactory(400)
const unauthorized = buatFactory(401)
const paymentRequired = buatFactory(402)
const forbidden = buatFactory(403)
const notFound = buatFactory(404)
const notAcceptable = buatFactory(406)
const proxyAuthenticationRequired = buatFactory(407)
const requestTimeout = buatFactory(408)
const conflict = buatFactory(409)
const gone = buatFactory(410)
const lengthRequired = buatFactory(411)
const preconditionFailed = buatFactory(412)
const payloadTooLarge = buatFactory(413)
const uriTooLong = buatFactory(414)
const unsupportedMediaType = buatFactory(415)
const rangeNotSatisfiable = buatFactory(416)
const expectationFailed = buatFactory(417)
const imATeapot = buatFactory(418)
const misdirectedRequest = buatFactory(421)
const unprocessableContent = buatFactory(422)
const locked = buatFactory(423)
const failedDependency = buatFactory(424)
const tooEarly = buatFactory(425)
const upgradeRequired = buatFactory(426)
const preconditionRequired = buatFactory(428)
const tooManyRequests = buatFactory(429)
const requestHeaderFieldsTooLarge = buatFactory(431)
const unavailableForLegalReasons = buatFactory(451)
const internalServerError = buatFactory(500)
const notImplemented = buatFactory(501)
const badGateway = buatFactory(502)
const serviceUnavailable = buatFactory(503)
const gatewayTimeout = buatFactory(504)
const httpVersionNotSupported = buatFactory(505)
const variantAlsoNegotiates = buatFactory(506)
const insufficientStorage = buatFactory(507)
const loopDetected = buatFactory(508)
const notExtended = buatFactory(510)
const networkAuthenticationRequired = buatFactory(511)

/**
 * 405 khusus: menyimpan daftar metode yang diizinkan di `details.allow`.
 * `allow` boleh string ("GET, POST") atau array.
 */
function methodNotAllowed(allow) {
  const list = Array.isArray(allow) ? allow.join(', ') : String(allow || '')
  return new HttpError(405, undefined, { details: { allow: list } })
}

module.exports = {
  HttpError,
  ERROR_CATALOG,
  DEFAULT_MESSAGES,
  CODE_SLUGS,
  badRequest,
  unauthorized,
  paymentRequired,
  forbidden,
  notFound,
  methodNotAllowed,
  notAcceptable,
  proxyAuthenticationRequired,
  requestTimeout,
  conflict,
  gone,
  lengthRequired,
  preconditionFailed,
  payloadTooLarge,
  uriTooLong,
  unsupportedMediaType,
  rangeNotSatisfiable,
  expectationFailed,
  imATeapot,
  misdirectedRequest,
  unprocessableContent,
  locked,
  failedDependency,
  tooEarly,
  upgradeRequired,
  preconditionRequired,
  tooManyRequests,
  requestHeaderFieldsTooLarge,
  unavailableForLegalReasons,
  internalServerError,
  notImplemented,
  badGateway,
  serviceUnavailable,
  gatewayTimeout,
  httpVersionNotSupported,
  variantAlsoNegotiates,
  insufficientStorage,
  loopDetected,
  notExtended,
  networkAuthenticationRequired,
}
