'use strict'

/**
 * Halaman error HTML mandiri (tanpa aset eksternal / CDN) untuk respons
 * negosiasi `Accept: text/html`. Semua teks dinamis WAJIB di-escape agar
 * path permintaan atau detail lain tidak bisa menyuntikkan HTML/JS (XSS).
 */

/** Escape karakter HTML pada teks yang disisipkan ke template. */
function escapeHtml(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Ikon SVG sederhana berbeda untuk kategori klien dan server. */
function iconFor(category) {
  if (category === 'server') {
    // Ikon roda gigi (server / kesalahan internal).
    return `
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3.2"></circle>
        <path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9"></path>
      </svg>`
  }
  // Ikon kaca pembesar (klien / permintaan tidak ditemukan atau tidak valid).
  return `
    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5"></circle>
      <path d="M15.4 15.4 21 21"></path>
    </svg>`
}

/**
 * Render satu halaman error HTML lengkap.
 * @param {{ status:number, title:string, description:string, detail?:string, category?:'client'|'server' }} opts
 * @returns {string}
 */
function renderErrorPage(opts = {}) {
  const status = Number(opts.status) || 500
  const category = opts.category || (status >= 500 ? 'server' : 'client')
  const title = opts.title || 'Error'
  const description = opts.description || ''
  const detail = opts.detail

  const home =
    process.env.CLIENT_URL || 'http://localhost:5173'
  const support =
    process.env.SUPPORT_EMAIL || 'support@eventify.example'

  // Tombol "Try Again" berguna untuk 5xx dan 429 (masalah sementara).
  const showRetry = status >= 500 || status === 429

  // Literal JS yang aman: JSON.stringify lalu escape "<" agar tidak bisa
  // menutup tag <script> lebih awal.
  const homeLiteral = JSON.stringify(home).replace(/</g, '\\u003c')
  const supportHref = `mailto:${support}`

  const detailBlock =
    detail === undefined || detail === null || detail === ''
      ? ''
      : `<div class="detail"><span class="detail-label">Detail</span><code>${escapeHtml(detail)}</code></div>`

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${escapeHtml(String(status))} - ${escapeHtml(title)} | Eventify</title>
  <style>
    :root {
      --dark: #104f55;
      --teal: #32746d;
      --bg: #f5f7f5;
      --card: #ffffff;
      --text: #1d2b2a;
      --muted: #5b6f6c;
      --border: #dce7e3;
      --shadow: 0 18px 45px rgba(16, 79, 85, 0.13);
    }
    * { box-sizing: border-box; }
    html, body { height: 100%; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background:
        radial-gradient(circle at 12% 8%, rgba(50, 116, 109, 0.14), transparent 42%),
        radial-gradient(circle at 88% 92%, rgba(16, 79, 85, 0.16), transparent 46%),
        var(--bg);
      color: var(--text);
      font-family: "Segoe UI", system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.55;
    }
    .card {
      width: 100%;
      max-width: 560px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 40px 36px 34px;
      box-shadow: var(--shadow);
      text-align: center;
      position: relative;
      overflow: hidden;
      animation: masuk 0.35s ease-out both;
    }
    .card::before {
      content: "";
      position: absolute;
      inset: 0 0 auto 0;
      height: 6px;
      background: linear-gradient(135deg, var(--dark), var(--teal));
    }
    @keyframes masuk {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .badge {
      width: 64px;
      height: 64px;
      margin: 6px auto 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 18px;
      color: #fff;
      background: linear-gradient(135deg, var(--dark), var(--teal));
      box-shadow: 0 10px 24px rgba(16, 79, 85, 0.25);
    }
    .icon { width: 32px; height: 32px; }
    .status {
      margin: 10px 0 0;
      font-size: 92px;
      line-height: 1;
      font-weight: 800;
      letter-spacing: -2px;
      background: linear-gradient(135deg, var(--dark), var(--teal));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    /* Fallback bila browser tidak mendukung teks gradasi. */
    @supports not ((background-clip: text) or (-webkit-background-clip: text)) {
      .status { color: var(--dark); background: none; }
    }
    h1 {
      margin: 14px 0 8px;
      font-size: 24px;
      font-weight: 700;
      color: var(--dark);
    }
    p.lead {
      margin: 0 auto;
      max-width: 420px;
      color: var(--muted);
      font-size: 15px;
    }
    .detail {
      margin: 20px 0 0;
      padding: 12px 14px;
      border-radius: 12px;
      background: #f2f7f5;
      border: 1px dashed var(--border);
      text-align: left;
      font-size: 12.5px;
      color: var(--muted);
      overflow-wrap: anywhere;
    }
    .detail-label {
      display: block;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--teal);
      margin-bottom: 3px;
    }
    .detail code {
      font-family: "Cascadia Code", Consolas, "Courier New", monospace;
      color: var(--text);
    }
    .actions {
      margin-top: 26px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      justify-content: center;
    }
    .btn {
      appearance: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 42px;
      padding: 0 18px;
      border-radius: 11px;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--dark);
      font: inherit;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .btn:hover { transform: translateY(-1px); box-shadow: 0 8px 18px rgba(16, 79, 85, 0.12); }
    .btn:active { transform: translateY(0); }
    .btn:focus-visible { outline: 3px solid rgba(50, 116, 109, 0.35); outline-offset: 2px; }
    .btn.primary {
      border-color: transparent;
      color: #fff;
      background: linear-gradient(135deg, var(--dark), var(--teal));
    }
    .btn.ghost { background: transparent; border-color: transparent; color: var(--muted); }
    .btn.ghost:hover { color: var(--dark); box-shadow: none; text-decoration: underline; }
    .footer {
      margin-top: 26px;
      font-size: 11.5px;
      color: #8aa09b;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    @media (max-width: 560px) {
      body { padding: 14px; }
      .card { padding: 30px 20px 24px; border-radius: 18px; }
      .status { font-size: 66px; }
      h1 { font-size: 20px; }
      p.lead { font-size: 14px; }
      .actions { flex-direction: column; }
      .btn { width: 100%; }
    }
    @media (min-width: 561px) and (max-width: 900px) {
      .status { font-size: 78px; }
      .card { max-width: 520px; }
    }
    @media (min-width: 901px) {
      .status { font-size: 104px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .card { animation: none; }
      .btn { transition: none; }
    }
  </style>
</head>
<body>
  <main class="card" role="main">
    <div class="badge">${iconFor(category)}</div>
    <div class="status">${escapeHtml(String(status))}</div>
    <h1>${escapeHtml(title)}</h1>
    <p class="lead">${escapeHtml(description)}</p>
    ${detailBlock}
    <div class="actions">
      <a class="btn primary" href="${escapeHtml(home)}">Back to Home</a>
      <button class="btn" id="go-back" type="button">Go Back</button>
      ${showRetry ? '<button class="btn" id="try-again" type="button">Try Again</button>' : ''}
      <a class="btn ghost" href="${escapeHtml(supportHref)}">Contact Support</a>
    </div>
    <div class="footer">Eventify &middot; ${escapeHtml(String(status))}</div>
  </main>
  <script>
    (function () {
      var home = ${homeLiteral};
      var back = document.getElementById('go-back');
      if (back) {
        back.addEventListener('click', function () {
          if (window.history.length > 1) window.history.back();
          else window.location.href = home;
        });
      }
      var retry = document.getElementById('try-again');
      if (retry) {
        retry.addEventListener('click', function () { window.location.reload(); });
      }
    })();
  </script>
</body>
</html>`
}

module.exports = { renderErrorPage, escapeHtml }
