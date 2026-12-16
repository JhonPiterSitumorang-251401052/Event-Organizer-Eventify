'use strict'

const { HttpError } = require('../utils/httpErrors')

/**
 * Penjaga (guard) permintaan yang dipasang khusus di bawah mount `/api`.
 * Catatan: di dalam mount, `req.path` sudah relatif terhadap `/api`,
 * jadi pengecekan memakai `req.originalUrl`.
 */

function diBawahApi(req) {
  return String(req.originalUrl || '').startsWith('/api')
}

/** 414 bila URL permintaan melebihi batas. */
function maxUrlLength(limit = 2048) {
  return function maxUrlLengthGuard(req, res, next) {
    if (!diBawahApi(req)) return next()
    if (String(req.originalUrl || '').length > limit) {
      return next(new HttpError(414, 'URL permintaan terlalu panjang.'))
    }
    return next()
  }
}

/** 417 bila header Expect ada tetapi bukan `100-continue`. */
function expectationGuard(req, res, next) {
  if (!diBawahApi(req)) return next()
  const expect = req.headers.expect
  if (expect && String(expect).toLowerCase() !== '100-continue') {
    return next(new HttpError(417, 'Harapan header Expect tidak didukung.'))
  }
  return next()
}

function punyaBody(req) {
  const transfer = req.headers['transfer-encoding']
  const length = req.headers['content-length']
  return Boolean(transfer) || (length !== undefined && Number(length) > 0)
}

/** 411 bila POST/PUT/PATCH tidak menyertakan Content-Length maupun Transfer-Encoding. */
function contentLengthRequired(req, res, next) {
  if (!diBawahApi(req)) return next()
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next()

  const transfer = req.headers['transfer-encoding']
  const length = req.headers['content-length']
  if (transfer || length !== undefined) return next()

  return next(
    new HttpError(411, 'Header Content-Length wajib dikirim untuk permintaan ini.')
  )
}

/** 415 bila body dikirim dengan tipe media yang tidak didukung. */
function contentTypeGuard(req, res, next) {
  if (!diBawahApi(req)) return next()
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next()
  if (!punyaBody(req)) return next()

  const contentType = String(req.headers['content-type'] || '').toLowerCase()
  const didukung =
    contentType.startsWith('application/json') ||
    contentType.startsWith('multipart/form-data')

  if (!didukung) {
    return next(
      new HttpError(
        415,
        'Tipe media tidak didukung. Gunakan application/json atau multipart/form-data.'
      )
    )
  }
  return next()
}

/** 406 bila klien tidak menerima JSON maupun HTML. */
function acceptGuard(req, res, next) {
  if (!diBawahApi(req)) return next()
  if (!req.accepts('json') && !req.accepts('html')) {
    return next(new HttpError(406, 'Format yang diminta tidak dapat diproses server.'))
  }
  return next()
}

/**
 * 408 bila respons belum selesai dalam `ms` milidetik.
 * Timer selalu dibersihkan saat respons selesai/tertutup agar tidak ada
 * pengiriman ganda (cek `res.headersSent`).
 */
function requestTimeout(ms = Number(process.env.REQUEST_TIMEOUT_MS) || 60000) {
  return function requestTimeoutGuard(req, res, next) {
    if (!diBawahApi(req)) return next()

    const timer = setTimeout(() => {
      if (!res.headersSent && !res.writableEnded) {
        next(new HttpError(408, 'Permintaan melebihi batas waktu.'))
      }
    }, ms)

    const bersihkan = () => clearTimeout(timer)
    res.on('finish', bersihkan)
    res.on('close', bersihkan)

    return next()
  }
}

module.exports = {
  maxUrlLength,
  expectationGuard,
  contentLengthRequired,
  contentTypeGuard,
  acceptGuard,
  requestTimeout,
}
