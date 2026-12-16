import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** Rute yang memang punya halaman di aplikasi React. */
const KNOWN_ROUTES = new Set([
  '/',
  '/login',
  '/booking',
  '/calendar',
  '/packages',
  '/services',
  '/portfolio',
])

/** Prefix request internal Vite yang tidak boleh dianggap 404. */
const INTERNAL_PREFIXES = [
  '/@',
  '/__',
  '/node_modules/',
  '/src/',
  '/assets/',
  '/public/',
]

/**
 * Plugin dev-server: kirim status HTTP 404 yang sebenarnya untuk URL tidak
 * dikenal, tetapi tetap kembalikan index.html supaya React bisa boot dan
 * menampilkan halaman NotFound.
 *
 * Middleware didaftarkan langsung di badan configureServer agar berjalan
 * SEBELUM html fallback bawaan Vite.
 */
function eventifySpaStatus() {
  return {
    name: 'eventify-spa-status',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const method = req.method || 'GET'
        if (method !== 'GET' && method !== 'HEAD') return next()

        const accept = req.headers.accept || ''
        if (!accept.includes('text/html')) return next()

        const pathname = (req.url || '/').split('?')[0]

        // Aset, modul Vite, dan request internal: jangan disentuh.
        if (INTERNAL_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
          return next()
        }
        if (pathname.includes('/@vite') || pathname.includes('/@react-refresh')) {
          return next()
        }

        // Path dengan ekstensi file (mis. /favicon.ico) bukan halaman SPA.
        if (/\.[a-zA-Z0-9]+$/.test(pathname)) return next()

        // Rute yang dikenal diteruskan ke Vite (200).
        if (KNOWN_ROUTES.has(pathname)) return next()

        // URL tidak dikenal: balas 404 tetapi dengan index.html.
        readFile(join(server.config.root, 'index.html'), 'utf8')
          .then((html) => {
            res.statusCode = 404
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            if (method === 'HEAD') res.end()
            else res.end(html)
          })
          .catch(() => next())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), eventifySpaStatus()],
})
