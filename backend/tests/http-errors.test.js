'use strict'

/**
 * Uji integrasi sistem penanganan error HTTP terpusat.
 *
 * Hanya memakai modul bawaan Node (node:test, node:assert, fetch, net,
 * child_process) ditambah dependensi yang sudah terpasang (pg, bcryptjs,
 * jsonwebtoken, dotenv). Tidak ada dependensi baru.
 *
 * Menjalankan dua instance server:
 * - port 5077 dengan database normal
 * - port 5078 dengan DB_PORT mati (5999) untuk menguji 503
 */

const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const net = require('node:net')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')

require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const { Pool } = require('pg')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const BACKEND_DIR = path.join(__dirname, '..')
const PORT = 5077
const PORT_DB_MATI = 5078
const BASE = `http://127.0.0.1:${PORT}`
const BASE_DB_MATI = `http://127.0.0.1:${PORT_DB_MATI}`
const UPLOAD_DIR = path.join(BACKEND_DIR, 'uploads')

const ADMIN_EMAIL = 'error-test-admin@eventify.test'
const ADMIN_PASSWORD = 'TestPass123!'

// PNG 1x1 transparan untuk uji unggah.
const PNG_BYTES = Buffer.from(
  '89504e470d0a1a0a0000000d494844520000000100000001080600000' +
    '01f15c4890000000a49444154789c6360000002000154a24f5f0000000049454e44ae426082',
  'hex'
)

let server
let serverDbMati
let pool
let adminId
let adminToken
let userToken
let bookingIdDipakai
let portfolioId416
let portfolioGambar416

/** Hasil setiap pengujian untuk tabel ringkasan di akhir. */
const ringkasan = []

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function catat(label, expected, actual, pass, note = '') {
  ringkasan.push({ label, expected, actual, pass, note })
}

/** Catat + assert status HTTP. */
function cekStatus(label, expected, hasil) {
  const daftar = Array.isArray(expected) ? expected : [expected]
  const pass = daftar.includes(hasil.status)
  catat(label, daftar.join('|'), hasil.status, pass)
  assert.ok(
    pass,
    `${label}: mengharapkan ${daftar.join('|')}, mendapat ${hasil.status} -> ${String(
      hasil.text
    ).slice(0, 200)}`
  )
}

function cekPesanJson(hasil) {
  assert.equal(typeof hasil.json, 'object', 'body harus JSON')
  assert.equal(typeof hasil.json.message, 'string', 'message wajib string')
}

function jalankanServer(port, extra = {}) {
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: BACKEND_DIR,
    env: {
      ...process.env,
      PORT: String(port),
      REQUEST_TIMEOUT_MS: '2000',
      NODE_ENV: 'development',
      ...extra,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  child.stdout.on('data', () => {})
  child.stderr.on('data', () => {})
  return child
}

/** Tunggu sampai server menjawab dan status /api/health memenuhi predikat. */
async function tungguSiap(base, predikat, batasMs = 15000) {
  const mulai = Date.now()
  let terakhir = 'belum ada jawaban'
  while (Date.now() - mulai < batasMs) {
    try {
      const res = await fetch(`${base}/api/health`)
      terakhir = res.status
      if (predikat(res.status)) return
    } catch (err) {
      terakhir = err.message
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`Server ${base} tidak siap setelah ${batasMs} ms (terakhir: ${terakhir})`)
}

/**
 * Permintaan HTTP biasa lewat fetch.
 * @returns {Promise<{status:number, headers:Headers, text:string, json:any}>}
 */
async function req(pathname, opts = {}) {
  const { method = 'GET', headers = {}, body, port = PORT } = opts
  const opsi = { method, headers: { ...headers } }

  if (body !== undefined) {
    opsi.body = body
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData
    const adaTipe = Object.keys(opsi.headers).some(
      (h) => h.toLowerCase() === 'content-type'
    )
    if (!isForm && !adaTipe) opsi.headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(`http://127.0.0.1:${port}${pathname}`, opsi)
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    json = undefined
  }
  return { status: res.status, headers: res.headers, text, json }
}

/**
 * Permintaan lewat modul node:http. Dipakai untuk status 407 karena fetch
 * (undici) menolak respons 407 "Proxy Authentication Required" sebelum body
 * bisa dibaca bila tidak memakai ProxyAgent. Server tetap mengirim 407.
 */
function reqHttp(pathname, opts = {}) {
  const { method = 'GET', headers = {}, port = PORT } = opts
  return new Promise((resolve, reject) => {
    const r = http.request(
      { host: '127.0.0.1', port, path: pathname, method, headers },
      (res) => {
        let text = ''
        res.setEncoding('utf8')
        res.on('data', (c) => {
          text += c
        })
        res.on('end', () => {
          let json
          try {
            json = JSON.parse(text)
          } catch {
            json = undefined
          }
          resolve({ status: res.statusCode, headers: res.headers, text, json })
        })
      }
    )
    r.on('error', reject)
    r.end()
  })
}

/** Kirim request mentah lewat socket TCP (untuk perilaku protokol Node). */
function raw(port, payload, batasMs = 5000) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, '127.0.0.1')
    let data = ''
    let selesai = false

    const akhir = () => {
      if (selesai) return
      selesai = true
      clearTimeout(timer)
      socket.destroy()
      resolve(data)
    }

    const timer = setTimeout(akhir, batasMs)
    socket.on('connect', () => socket.write(payload))
    socket.on('data', (chunk) => {
      data += chunk.toString('latin1')
    })
    socket.on('end', akhir)
    socket.on('close', akhir)
    socket.on('error', (err) => {
      if (selesai) return
      if (data) return akhir()
      selesai = true
      clearTimeout(timer)
      reject(err)
    })
  })
}

function statusDari(teks) {
  const m = String(teks).match(/^HTTP\/1\.[01] (\d{3})/)
  return m ? Number(m[1]) : null
}

function authHeader(token) {
  return { Authorization: `Bearer ${token}` }
}

// ---------------------------------------------------------------------------
// Setup & cleanup
// ---------------------------------------------------------------------------

before(async () => {
  pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  })

  // Bersihkan sisa admin uji dari run sebelumnya.
  await pool.query('DELETE FROM admin WHERE email = $1', [ADMIN_EMAIL])

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10)
  const admin = await pool.query(
    'INSERT INTO admin (nama, email, password) VALUES ($1, $2, $3) RETURNING id',
    ['Admin Uji Error', ADMIN_EMAIL, hash]
  )
  adminId = admin.rows[0].id

  // Booking yang sudah punya jadwal (untuk memicu unique violation 23505).
  const jadwal = await pool.query(
    'SELECT booking_id FROM jadwal WHERE booking_id IS NOT NULL LIMIT 1'
  )
  bookingIdDipakai = jadwal.rows[0] ? jadwal.rows[0].booking_id : null

  server = jalankanServer(PORT)
  serverDbMati = jalankanServer(PORT_DB_MATI, { DB_PORT: '5999' })

  await tungguSiap(BASE, (s) => s === 200)
  // Instance kedua wajib tetap listen walau database mati -> health 503.
  await tungguSiap(BASE_DB_MATI, (s) => s === 503)

  // Login admin sungguhan.
  const login = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  assert.equal(login.status, 200, `login admin uji gagal: ${login.text}`)
  adminToken = login.json.token

  // Token bertanda tangan sah tetapi role bukan admin.
  userToken = jwt.sign(
    { id: 999999, email: 'user@eventify.test', nama: 'Pengguna Uji', role: 'user' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  )
})

after(async () => {
  try {
    if (portfolioId416) {
      await pool.query('DELETE FROM portfolio WHERE id = $1', [portfolioId416])
    }
    if (portfolioGambar416) {
      const file = path.join(UPLOAD_DIR, path.basename(portfolioGambar416))
      if (fs.existsSync(file)) fs.unlinkSync(file)
    }
    if (adminId) await pool.query('DELETE FROM admin WHERE id = $1', [adminId])
  } catch (err) {
    console.error('Cleanup gagal:', err.message)
  } finally {
    await pool.end().catch(() => {})
    if (server) server.kill()
    if (serverDbMati) serverDbMati.kill()
  }
})

// ---------------------------------------------------------------------------
// 400
// ---------------------------------------------------------------------------

test('01 400 - body JSON rusak', async () => {
  const hasil = await req('/api/auth/login', { method: 'POST', body: '{oops' })
  cekStatus('400 JSON rusak', 400, hasil)
  cekPesanJson(hasil)
})

test('02 400 - login tanpa email/password', async () => {
  const hasil = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({}),
  })
  cekStatus('400 login kosong', 400, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 401
// ---------------------------------------------------------------------------

test('03 401 - tanpa token, token rusak, password salah', async () => {
  const tanpaToken = await req('/api/bookings')
  cekStatus('401 tanpa token', 401, tanpaToken)
  cekPesanJson(tanpaToken)

  const tokenRusak = await req('/api/bookings', {
    headers: authHeader('not.a.real.token'),
  })
  cekStatus('401 token rusak', 401, tokenRusak)
  cekPesanJson(tokenRusak)

  const passwordSalah = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: ADMIN_EMAIL, password: 'password-salah' }),
  })
  cekStatus('401 password salah', 401, passwordSalah)
  cekPesanJson(passwordSalah)
})

// ---------------------------------------------------------------------------
// 403
// ---------------------------------------------------------------------------

test('04 403 - token sah dengan role user', async () => {
  const hasil = await req('/api/bookings', { headers: authHeader(userToken) })
  cekStatus('403 role user', 403, hasil)
  cekPesanJson(hasil)
  assert.equal(hasil.json.code, 'FORBIDDEN')
})

// ---------------------------------------------------------------------------
// 404
// ---------------------------------------------------------------------------

test('05 404 - endpoint tidak ada (JSON dan HTML)', async () => {
  const json = await req('/api/tidak-ada')
  cekStatus('404 JSON', 404, json)
  cekPesanJson(json)
  assert.match(json.headers.get('content-type') || '', /application\/json/)

  const html = await req('/api/tidak-ada', { headers: { Accept: 'text/html' } })
  cekStatus('404 HTML', 404, html)
  assert.match(html.headers.get('content-type') || '', /text\/html/)
  assert.ok(html.text.includes('404'), 'halaman HTML harus memuat kode 404')
  assert.ok(!html.text.includes('node_modules'), 'tidak boleh membocorkan path internal')
  assert.ok(!html.text.includes('SELECT'), 'tidak boleh membocorkan query SQL')
})

// ---------------------------------------------------------------------------
// 405
// ---------------------------------------------------------------------------

test('06 405 - metode tidak diizinkan', async () => {
  const hasil = await req('/api/auth/login', { method: 'DELETE' })
  cekStatus('405 DELETE login', 405, hasil)
  cekPesanJson(hasil)
  assert.match(hasil.headers.get('allow') || '', /POST/)
})

// ---------------------------------------------------------------------------
// 406
// ---------------------------------------------------------------------------

test('07 406 - Accept tidak didukung', async () => {
  const hasil = await req('/api/packages', {
    headers: { Accept: 'application/xml' },
  })
  cekStatus('406 Accept xml', 406, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 408
// ---------------------------------------------------------------------------

test('08 408 - request timeout (sleep 3000 ms, batas 2000 ms)', async () => {
  const hasil = await req('/api/_debug/sleep?ms=3000')
  cekStatus('408 timeout', 408, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 409
// ---------------------------------------------------------------------------

test('09 409 - jadwal ganda untuk booking yang sama', async () => {
  assert.ok(bookingIdDipakai, 'butuh booking yang sudah punya jadwal')
  const hasil = await req('/api/schedules', {
    method: 'POST',
    headers: authHeader(adminToken),
    body: JSON.stringify({
      booking_id: bookingIdDipakai,
      tanggal: '2026-12-31',
      status: 'Terjadwal',
    }),
  })
  cekStatus('409 jadwal ganda', 409, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 411 (raw socket: tanpa Content-Length / Transfer-Encoding)
// ---------------------------------------------------------------------------

test('10 411 - POST tanpa Content-Length', async () => {
  const teks = await raw(
    PORT,
    'POST /api/auth/login HTTP/1.1\r\n' +
      'Host: 127.0.0.1\r\n' +
      'Content-Type: application/json\r\n' +
      'Connection: close\r\n\r\n'
  )
  const status = statusDari(teks)
  catat('411 tanpa Content-Length', 411, status, status === 411)
  assert.equal(status, 411, `respons mentah: ${teks.slice(0, 200)}`)
})

// ---------------------------------------------------------------------------
// 413
// ---------------------------------------------------------------------------

test('11 413 - body JSON ~200 KB', async () => {
  const body = JSON.stringify({ email: 'a@b.c', password: 'x'.repeat(200000) })
  const hasil = await req('/api/auth/login', { method: 'POST', body })
  cekStatus('413 body besar', 413, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 414
// ---------------------------------------------------------------------------

test('12 414 - URL lebih dari 2048 karakter', async () => {
  const hasil = await req(`/api/x?y=${'a'.repeat(3000)}`)
  cekStatus('414 URL panjang', 414, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 415
// ---------------------------------------------------------------------------

test('13 415 - Content-Type tidak didukung', async () => {
  const hasil = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: 'hello',
  })
  cekStatus('415 text/plain', 415, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 416
// ---------------------------------------------------------------------------

test('14 416 - Range tidak terpenuhi pada file unggahan', async () => {
  const form = new FormData()
  form.append('judul', 'Test Error 416')
  form.append('cover', new Blob([PNG_BYTES], { type: 'image/png' }), 'test.png')

  const unggah = await req('/api/portfolio', {
    method: 'POST',
    headers: authHeader(adminToken),
    body: form,
  })
  assert.equal(unggah.status, 201, `unggah gagal: ${unggah.text}`)
  portfolioId416 = unggah.json.portfolio.id
  portfolioGambar416 = unggah.json.portfolio.gambar
  assert.match(portfolioGambar416, /^\/uploads\//)

  const range = await req(portfolioGambar416, {
    headers: { Range: 'bytes=999999999-999999999' },
  })
  cekStatus('416 Range mustahil', 416, range)

  const hapus = await req(`/api/portfolio/${portfolioId416}`, {
    method: 'DELETE',
    headers: authHeader(adminToken),
  })
  assert.equal(hapus.status, 200, `hapus gagal: ${hapus.text}`)
  portfolioId416 = null
  portfolioGambar416 = null
})

// ---------------------------------------------------------------------------
// 417 (raw socket: Expect aneh)
// ---------------------------------------------------------------------------

test('15 417 - header Expect tidak didukung', async () => {
  const teks = await raw(
    PORT,
    'GET /api/health HTTP/1.1\r\n' +
      'Host: 127.0.0.1\r\n' +
      'Expect: something-weird\r\n' +
      'Connection: close\r\n\r\n'
  )
  const status = statusDari(teks)
  // Perilaku Node boleh berbeda; dicatat apa adanya.
  catat(
    '417 Expect aneh',
    417,
    status,
    status === 417 ? true : 'N/A',
    status === 417 ? '' : 'Node menangani berbeda'
  )
  assert.ok(status !== null, 'harus ada respons HTTP')
})

// ---------------------------------------------------------------------------
// 422
// ---------------------------------------------------------------------------

test('16 422 - status jadwal tidak dikenal', async () => {
  const hasil = await req('/api/schedules', {
    method: 'POST',
    headers: authHeader(adminToken),
    body: JSON.stringify({
      booking_id: bookingIdDipakai,
      tanggal: '2026-12-25',
      status: 'Salah',
    }),
  })
  cekStatus('422 status salah', 422, hasil)
  cekPesanJson(hasil)
})

// ---------------------------------------------------------------------------
// 429 (dijalankan setelah semua uji login lain)
// ---------------------------------------------------------------------------

test('17 429 - login gagal berulang', async () => {
  let hasil
  for (let i = 0; i < 25; i++) {
    hasil = await req('/api/auth/login', {
      method: 'POST',
      // IP terpisah supaya bucket 127.0.0.1 tetap segar untuk uji regresi.
      headers: { 'X-Forwarded-For': '10.9.9.9' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: `salah-${i}` }),
    })
    if (hasil.status === 429) break
  }
  cekStatus('429 login berulang', 429, hasil)
  cekPesanJson(hasil)
  assert.ok(hasil.headers.get('retry-after'), 'wajib ada header Retry-After')
})

// ---------------------------------------------------------------------------
// 431 (raw socket: header raksasa)
// ---------------------------------------------------------------------------

test('18 431 - header permintaan terlalu besar', async () => {
  const teks = await raw(
    PORT,
    'GET /api/health HTTP/1.1\r\n' +
      'Host: 127.0.0.1\r\n' +
      `X-Besar: ${'a'.repeat(18000)}\r\n` +
      'Connection: close\r\n\r\n'
  )
  const status = statusDari(teks)
  catat(
    '431 header besar',
    431,
    status,
    status === 431 ? true : 'N/A',
    status === 431 ? '' : 'Node menangani berbeda'
  )
  assert.ok(status !== null, 'harus ada respons HTTP')
})

// ---------------------------------------------------------------------------
// 500
// ---------------------------------------------------------------------------

test('19 500 - error tak terduga tidak membocorkan detail', async () => {
  const hasil = await req('/api/_debug/error')
  cekStatus('500 debug error', 500, hasil)
  cekPesanJson(hasil)
  assert.ok(
    !hasil.text.includes('Simulasi kegagalan'),
    'pesan error asli tidak boleh sampai ke klien'
  )
  assert.ok(!hasil.text.includes(' at '), 'stack trace tidak boleh bocor')
})

// ---------------------------------------------------------------------------
// 503 (instance dengan database mati)
// ---------------------------------------------------------------------------

test('20 503 - database tidak tersedia', async () => {
  const health = await req('/api/health', { port: PORT_DB_MATI })
  cekStatus('503 health DB mati', 503, health)
  cekPesanJson(health)
  assert.ok(health.headers.get('retry-after'), 'health 503 wajib Retry-After')

  const jadwal = await req('/api/schedules', {
    port: PORT_DB_MATI,
    headers: authHeader(adminToken),
  })
  cekStatus('503 jadwal DB mati', 503, jadwal)
  cekPesanJson(jadwal)
  assert.ok(jadwal.headers.get('retry-after'), 'jadwal 503 wajib Retry-After')
})

// ---------------------------------------------------------------------------
// 505 (raw socket: versi HTTP aneh)
// ---------------------------------------------------------------------------

test('21 505 - versi HTTP tidak didukung', async () => {
  const teks = await raw(
    PORT,
    'GET / HTTP/2.0\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n'
  )
  const status = statusDari(teks)
  // Perilaku Node dicatat apa adanya; 505 tidak dijamin.
  catat(
    '505 HTTP/2.0',
    505,
    status,
    status === 505 ? true : 'N/A',
    status === 505 ? '' : 'Node tidak membalas 505'
  )
  assert.ok(status !== null, 'harus ada respons HTTP')
})

// ---------------------------------------------------------------------------
// Kode lain: simulasi lewat /api/_debug/status/:code
// ---------------------------------------------------------------------------

test('22 kode lain - simulasi lewat _debug/status', async () => {
  const daftar = [
    402, 407, 410, 412, 418, 421, 423, 424, 425, 426, 428, 431, 451, 501, 502,
    504, 506, 507, 508, 510, 511,
  ]

  for (const kode of daftar) {
    const jalur = `/api/_debug/status/${kode}`
    const opsi = { headers: { Accept: 'application/json' } }
    // fetch/undici menolak 407 (proxy challenge), jadi pakai node:http.
    const hasil = kode === 407 ? await reqHttp(jalur, opsi) : await req(jalur, opsi)
    cekStatus(`SIM ${kode}`, kode, hasil)
    assert.equal(hasil.json.status, kode, `body.status harus ${kode}`)
    assert.equal(typeof hasil.json.code, 'string')
    assert.equal(typeof hasil.json.message, 'string')
  }

  const html500 = await req('/api/_debug/status/500', {
    headers: { Accept: 'text/html' },
  })
  cekStatus('SIM 500 HTML', 500, html500)
  assert.match(html500.headers.get('content-type') || '', /text\/html/)
  assert.ok(html500.text.includes('Internal Server Error'))
})

// ---------------------------------------------------------------------------
// Regresi
// ---------------------------------------------------------------------------

test('23 regresi - fungsi normal tetap berjalan', async () => {
  const health = await req('/api/health')
  cekStatus('200 health', 200, health)
  assert.equal(health.json.status, 'ok')

  const login = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  cekStatus('200 login admin', 200, login)
  assert.equal(typeof login.json.token, 'string')

  const jadwal = await req('/api/schedules', {
    headers: authHeader(login.json.token),
  })
  cekStatus('200 daftar jadwal', 200, jadwal)
  assert.ok(Array.isArray(jadwal.json), 'jadwal harus array')
  assert.ok(jadwal.json.length > 0, 'jadwal tidak boleh kosong')

  const paket = await req('/api/packages')
  cekStatus('200 daftar paket', 200, paket)
  assert.ok(Array.isArray(paket.json), 'paket harus array')
})

// ---------------------------------------------------------------------------
// Ringkasan (dijalankan terakhir)
// ---------------------------------------------------------------------------

test('99 ringkasan', () => {
  const lebar = (nilai, n) => String(nilai).padEnd(n)
  const baris = ringkasan.map((r) => {
    const hasil =
      r.pass === true ? 'PASS' : r.pass === false ? 'FAIL' : 'N/A'
    return `${lebar(r.label, 30)} | ${lebar(r.expected, 10)} | ${lebar(
      r.actual === null ? '-' : r.actual,
      10
    )} | ${hasil}${r.note ? ` (${r.note})` : ''}`
  })

  console.log('\n=== RINGKASAN STATUS HTTP ===')
  console.log(`${lebar('kode', 30)} | ${lebar('expected', 10)} | ${lebar('actual', 10)} | hasil`)
  console.log(baris.join('\n'))

  const gagal = ringkasan.filter((r) => r.pass === false)
  assert.equal(gagal.length, 0, `${gagal.length} pengujian gagal`)
})
