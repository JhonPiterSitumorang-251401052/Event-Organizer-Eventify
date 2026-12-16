'use strict'

const { methodNotAllowed: methodNotAllowedMiddleware } = require('./errorHandler')

/**
 * Pembangun tabel rute + penolak metode HTTP yang tidak terdaftar (405).
 *
 * Tabel dibangun dengan mengintrospeksi router Express SETELAH semua rute
 * dipasang. Seluruh proses dibungkus try/catch: bila struktur internal
 * Express berubah, server tetap hidup dan hanya kehilangan respons 405
 * (permintaan akan jatuh ke 404 biasa).
 */

/** Escape karakter regex literal pada potongan path. */
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Ubah path Express (mis. `/api/services/:id`) menjadi RegExp yang cocok
 * dengan SELURUH path. `:param` -> `[^/]+`, segmen berakhiran `?` -> opsional.
 */
function pathToRegex(fullPath) {
  const bersih =
    String(fullPath || '/').length > 1
      ? String(fullPath).replace(/\/+$/, '')
      : String(fullPath || '/')

  const pola = bersih
    .split('/')
    .map((segmen) => {
      if (!segmen) return ''
      let s = segmen
      let opsional = false
      if (s.endsWith('?')) {
        opsional = true
        s = s.slice(0, -1)
      }
      let hasil
      if (s.startsWith(':')) hasil = '[^/]+'
      else if (s === '*') hasil = '.*'
      else hasil = escapeRegex(s)
      return opsional ? `(?:${hasil})?` : hasil
    })
    .join('\\/')

  return new RegExp(`^${pola === '' ? '\\/' : pola}\\/?$`, 'i')
}

/**
 * Ambil path mount dari `layer.regexp.source` milik router yang dipasang.
 * Contoh Express 4: `^\/api\/auth\/?(?=\/|$)` -> `/api/auth`.
 * Mengembalikan null bila pola tidak bisa diurai dengan aman.
 */
function mountPathFromLayer(layer) {
  try {
    const source = String((layer && layer.regexp && layer.regexp.source) || '')
    if (!source) return ''

    let s = source
    if (s.startsWith('^')) s = s.slice(1)
    // Buang akhiran `\/?(?=\/|$)` khas mount Express.
    s = s.replace(/\\\/\?\(\?=\\\/\|\$\)$/, '')
    if (s.endsWith('$')) s = s.slice(0, -1)
    // Kembalikan escape slash menjadi slash biasa.
    s = s.replace(/\\\//g, '/')

    // Sisa backslash / grup regex berarti path tidak statis -> jangan ditebak.
    if (/[\\()[\]|+*?]/.test(s)) {
      console.warn(
        `[methodNotAllowed] Melewati mount yang tidak bisa diurai: ${source}`
      )
      return null
    }

    return s === '/' ? '' : s
  } catch (err) {
    console.warn('[methodNotAllowed] Gagal mengurai mount path:', err.message)
    return null
  }
}

/** Tambahkan satu entri tabel dari sebuah layer.route. */
function tambahEntri(table, mountPath, route) {
  if (!route) return

  const metode = Object.keys(route.methods || {})
    .filter((m) => m !== '_all')
    .map((m) => m.toUpperCase())
  if (metode.length === 0) return

  const paths = Array.isArray(route.path) ? route.path : [route.path]
  for (const p of paths) {
    if (typeof p !== 'string') continue
    const full =
      mountPath && mountPath !== '/'
        ? `${mountPath}${p.startsWith('/') ? '' : '/'}${p}`
        : p
    table.push({
      regex: pathToRegex(full),
      methods: new Set(metode),
      allow: metode.join(', '),
      path: full,
    })
  }
}

/**
 * Bangun tabel rute: `[{ regex, methods:Set, allow }]`.
 * @param {import('express').Express} app
 */
function buildRouteTable(app) {
  const table = []

  try {
    // Express 4 memakai app._router; Express 5 memakai app.router.
    const router = app && (app._router || app.router)
    const stack = router && Array.isArray(router.stack) ? router.stack : []

    for (const layer of stack) {
      try {
        if (!layer) continue

        // Rute langsung di app (mis. app.get('/api/health')).
        if (layer.route) {
          tambahEntri(table, '', layer.route)
          continue
        }

        // Router yang dipasang dengan app.use(...) memiliki stack sendiri.
        if (layer.handle && Array.isArray(layer.handle.stack)) {
          const mount = mountPathFromLayer(layer)
          if (mount === null) continue

          for (const sub of layer.handle.stack) {
            if (sub && sub.route) {
              tambahEntri(table, mount, sub.route)
            } else if (sub && sub.handle && Array.isArray(sub.handle.stack)) {
              // Router bersarang (jarang, tapi aman ditangani).
              const nest = mountPathFromLayer(sub)
              if (nest === null) continue
              for (const sub2 of sub.handle.stack) {
                if (sub2 && sub2.route) tambahEntri(table, `${mount}${nest}`, sub2.route)
              }
            }
          }
        }
      } catch (err) {
        console.warn('[methodNotAllowed] Gagal membaca satu layer:', err.message)
      }
    }
  } catch (err) {
    console.warn('[methodNotAllowed] Gagal membaca router Express:', err.message)
    return []
  }

  return table
}

/**
 * Middleware 405. Wajib dipasang SETELAH semua rute dan SEBELUM notFoundHandler.
 * Hanya berlaku untuk path di bawah `/api`.
 *
 * @param {Array<{regex:RegExp, methods:Set<string>, allow:string}>} table
 */
function rejectUnknownMethod(table) {
  const entries = Array.isArray(table) ? table : []

  return function rejectUnknownMethodMiddleware(req, res, next) {
    try {
      const jalur = String(req.path || req.originalUrl || '').split('?')[0]
      if (!jalur.startsWith('/api')) return next()

      const cocok = entries.filter((entry) => entry.regex.test(jalur))
      if (cocok.length === 0) return next()

      // Gabungkan metode dari semua entri yang cocok supaya path yang
      // tumpang tindih (mis. /services/admin vs /services/:id) tidak salah 405.
      const metode = new Set()
      for (const entry of cocok) for (const m of entry.methods) metode.add(m)
      const allow = Array.from(metode).join(', ')

      // HEAD dilayani otomatis oleh Express untuk rute GET.
      if (req.method === 'HEAD' && metode.has('GET')) return next()

      if (req.method === 'OPTIONS') {
        res.set('Allow', allow)
        return res.status(200).end()
      }

      if (!metode.has(req.method)) {
        // Factory dari errorHandler: menulis header Allow lalu meneruskan
        // HttpError 405 ke handler error terpusat.
        return methodNotAllowedMiddleware(allow)(req, res, next)
      }

      return next()
    } catch (err) {
      // Jangan pernah menggagalkan permintaan karena introspeksi gagal.
      console.warn('[methodNotAllowed] Gagal memeriksa metode:', err.message)
      return next()
    }
  }
}

module.exports = { buildRouteTable, rejectUnknownMethod }
