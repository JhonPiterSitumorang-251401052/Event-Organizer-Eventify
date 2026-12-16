# HTTP Error Code Documentation — Eventify

> University group assignment — comprehensive HTTP error code handling (4xx + 5xx)
> Repository: https://github.com/JhonPiterSitumorang-251401052/Event-Organizer-Eventify
> Local working copy: `C:\Users\LENOVO LOQ\GitHub\Event-Organizer-Eventify` (branch `main`, brought up to commit `fad605e` before implementation)

---

## 1. Project Overview

**Eventify** is an Event Organizer web application developed as a university group assignment. The scope of this work is a **comprehensive HTTP error code handling system covering the 4xx (client) and 5xx (server) status code families**, implemented across the backend API and the React single-page application (SPA).

### Technology stack

| Layer | Technology |
|---|---|
| Backend | Express 4 (CommonJS) + PostgreSQL (`pg` Pool) + JWT Bearer authentication + multer file uploads + CORS |
| Frontend (primary) | React 19 + Vite 8 (`frontend-react/`) with react-router-dom 7 |
| Frontend (legacy) | Plain HTML/CSS/JS static site (`frontend/`) |
| API base URL | `http://localhost:5000/api` (overridable via `VITE_API_URL`) |

### Problem before this work

Error handling was ad-hoc: routes used `try/catch` blocks that returned `res.status(500).json({ message: err.message })` (leaking internal details to clients), a catch-all middleware returned **400 for every error**, 404 responses were JSON-only, there was no handling for 405/406/411/413/414/415/417/429, authentication produced only 401 (no 403 distinction), no rate limiting existed, there were no custom error pages, and the frontend lost HTTP status codes when errors were converted to plain `Error` objects.

### What was built

A centralized, catalog-driven error system: an `HttpError` class and `ERROR_CATALOG` covering every assignment status code, a central error-handling middleware with normalization and JSON/HTML content negotiation, request guards, method-allowed registry, rate limiters, a separation of 401 vs 403, database-failure handling (503), branded error pages on both server and client, and an automated test suite of 24 test cases (`backend/tests/http-errors.test.js`).

---

## 2. What HTTP Status Codes Are

HTTP is a request/response protocol: the client sends a **request** (method, URL, headers, optional body), the server returns a **response** containing a status line `HTTP/1.1 <code> <reason-phrase>`, headers, and an optional body. The **status code** is a three-digit number that tells the client how the request was processed, without requiring it to parse the body.

The digits group meanings:

- **1xx — Informational**: the request was received, continue sending (e.g., `100 Continue`).
- **2xx — Success**: the request succeeded (e.g., `200 OK`, `201 Created`).
- **3xx — Redirection**: the client must take additional action (e.g., `301`, `302`).
- **4xx — Client errors**: the request is **invalid, unauthorized, or targets a missing/forbidden resource**. The client should fix the request; the server refuses to process it as sent. **The fault is on the client side.**
- **5xx — Server errors**: the request was well-formed, but the **server failed to fulfill it** due to an unexpected condition, overload, or upstream failure. The client did nothing wrong. **The fault is on the server side.**

For this assignment the relevant families are **4xx** and **5xx**. The practical difference matters for clients: a 4xx should never be retried unchanged (except 429/408, where a retry after a delay is correct), while a 5xx may be transient and often benefits from a retry with `Retry-After` guidance.

---

## 3. Classification of 4xx and 5xx Status Codes

### 3.1 4xx — Client errors

| Subcategory | Meaning | Codes in this assignment |
|---|---|---|
| **Request syntax and format** | The request is malformed, too large, or in an unsupported format/media type | 400, 406, 411, 412, 413, 414, 415, 417, 422, 425, 426, 428, 431 |
| **Authentication and authorization** | Credentials are missing/invalid (401) or the client is authenticated but not permitted (403, 407) | 401, 403, 407 |
| **Resource and method state** | The resource does not exist, the method is not allowed for it, or the request conflicts with its current state | 404, 405, 409, 410, 416, 423, 424 |
| **Traffic, timing, and routing** | Rate limits, timeouts, and requests directed to the wrong server | 408, 421, 429 |
| **Legal and special-purpose** | Blocked for legal reasons; informational/joke codes | 418, 451 |

Key distinction applied in Eventify: **401 vs 403**. `401 Authentication Required` means "you did not prove who you are" (missing/invalid token); `403 Access Forbidden` means "we know who you are, but you may not do this" (valid token, insufficient role). **400 vs 422**: `400` means the request is syntactically wrong or required fields are missing; `422` means the request is well-formed but its content is semantically invalid (e.g., an unknown enum value).

### 3.2 5xx — Server errors

| Subcategory | Meaning | Codes in this assignment |
|---|---|---|
| **Internal server errors** | Unexpected conditions, unimplemented features, or server-side logic faults | 500, 501, 506, 508, 510 |
| **Gateway / upstream errors** | An upstream or origin server behind a proxy misbehaved or timed out | 502, 504 |
| **Infrastructure and availability** | The service is temporarily unable to serve (database down, storage full, network auth) | 503, 507, 511 |
| **Protocol errors** | The server does not support the HTTP protocol version used | 505 |

In Eventify, the only 5xx codes reachable through the real application path are **500** (unhandled exception) and **503** (PostgreSQL unreachable). The remaining 5xx codes depend on infrastructure (proxies, gateways, disk-full conditions) that does not exist in this deployment, so they are provided through a controlled simulation endpoint and documented (see Sections 4 and 12).

---

## 4. Master Table of All Assignment Status Codes

**Status legend**

- **Organic test** — triggered through a real application path and verified by the automated suite (or manual smoke test).
- **Native** — produced natively by Node/Express/body-parser/serve-static, verified in the same real path.
- **Simulated test** — flows through the *same* central error handler via the development endpoint `GET /api/_debug/status/:code`; verified.
- **Documented-only** — meaning and handling documented; no real trigger exists in this application (infrastructure-dependent, informational, or platform-limited).

### 4.1 Client errors (4xx)

| Code | Title | Meaning | How it can be triggered in Eventify | Status |
|---|---|---|---|---|
| 400 | Invalid Request | The request is malformed or fails validation. | Malformed JSON body; empty required login fields; unexpected upload field; PostgreSQL `22P02`/`22001`/`23502` violations | Organic test (+ native body-parser mapping) |
| 401 | Authentication Required | The request lacks valid authentication credentials. | Missing token, garbage token, or wrong password on protected endpoints and login | Organic test |
| 402 | Payment Required | The resource requires payment before access. | Only via `/api/_debug/status/402` — Eventify has no payment gateway | Simulated test; documented-only |
| 403 | Access Forbidden | The server understood the request but refuses to authorize it. | Valid JWT whose `role` is not `admin` on an admin-only endpoint (e.g., `GET /api/bookings`) | Organic test |
| 404 | Page Not Found | The requested resource or endpoint cannot be found. | Unknown API endpoint; unknown SPA route (Vite dev plugin returns real 404 status) | Organic test |
| 405 | Method Not Allowed | The method is known but not supported by the target resource. | `DELETE /api/auth/login` → `Allow: POST` (route table registry) | Organic test |
| 406 | Not Acceptable | No response matches the client's `Accept` header. | `Accept: application/xml` (the API produces only JSON or HTML) | Organic test |
| 407 | Proxy Authentication Required | The client must authenticate with an upstream proxy. | Only via `/api/_debug/status/407` — no proxy exists in this deployment | Simulated test (via `node:http`); documented-only |
| 408 | Request Timeout | The server timed out waiting for the request to complete. | `GET /api/_debug/sleep?ms=3000` with `REQUEST_TIMEOUT_MS=2000` | Organic test |
| 409 | Request Conflict | The request conflicts with the current state of the resource. | Duplicate schedule insert violating unique index `uq_jadwal_booking` (PostgreSQL `23505`); also `23503` foreign-key violations | Organic test |
| 410 | Gone | The resource is permanently unavailable. | Only via `/api/_debug/status/410` — no permanently deleted/tombstoned resources | Simulated test; documented-only |
| 411 | Length Required | The request lacks a `Content-Length` header. | Raw `POST` with neither `Content-Length` nor `Transfer-Encoding` (app guard) | Organic test (native-style) |
| 412 | Precondition Failed | A request header condition evaluated to false. | Only via `/api/_debug/status/412` — no conditional request handling | Simulated test; documented-only |
| 413 | Content Too Large | The request body exceeds the server's limit. | JSON body over 100 KB (`express.json` limit → `entity.too.large`); upload over 5 MB (multer `LIMIT_FILE_SIZE`) | Organic test (+ native body-parser) |
| 414 | URI Too Long | The request target is longer than the server accepts. | URL longer than 2048 characters (`maxUrlLength` guard) | Organic test |
| 415 | Unsupported Media Type | The body is in an unsupported format. | `Content-Type: text/plain` (`contentTypeGuard`); non-JSON/multipart body; non-image upload (multer `fileFilter`) | Organic test |
| 416 | Range Not Satisfiable | The requested byte range cannot be satisfied. | `Range: bytes=999999999-` on an uploaded file served from `/uploads` (serve-static) | Organic test (+ native serve-static) |
| 417 | Expectation Failed | The `Expect` header expectation cannot be met. | Raw request with `Expect: something-weird` (app guard; Node also has a native `checkExpectation` path) | Organic test (+ native Node) |
| 418 | I'm a Teapot | The server refuses to brew coffee (RFC 2324 joke code). | Only via `/api/_debug/status/418` — informational code | Simulated test; documented-only (joke status) |
| 421 | Misdirected Request | The request was sent to a server that cannot answer it. | Only via `/api/_debug/status/421` — relevant with connection reuse behind proxies | Simulated test; documented-only |
| 422 | Unprocessable Content | The request is well-formed but semantically invalid. | Schedule `status: "Salah"` (enum violation), invalid schedule date format, invalid price | Organic test |
| 423 | Locked | The target resource is locked. | Only via `/api/_debug/status/423` — no locking in this app | Simulated test; documented-only |
| 424 | Failed Dependency | The request failed because a prior request failed. | Only via `/api/_debug/status/424` — no transactional dependencies | Simulated test; documented-only |
| 425 | Too Early | The server risks processing a replayed request. | Only via `/api/_debug/status/425` — no replay-protection logic | Simulated test; documented-only |
| 426 | Upgrade Required | The client must switch protocol (e.g., TLS). | Only via `/api/_debug/status/426` — no protocol upgrade requirement | Simulated test; documented-only |
| 428 | Precondition Required | The origin server requires a conditional request. | Only via `/api/_debug/status/428` — no conditional request handling | Simulated test; documented-only |
| 429 | Too Many Requests | The client sent too many requests in a given window. | Repeated failed logins trip `loginLimiter` (15-minute window, `LOGIN_RATE_LIMIT` or 10); response carries `Retry-After` | Organic test |
| 431 | Request Header Fields Too Large | The request headers are too large to process. | Raw request with an ~18 KB header (Node's native header-size limit, verified before Express) | Organic test (native Node) |
| 451 | Unavailable For Legal Reasons | The resource is unavailable for legal reasons. | Only via `/api/_debug/status/451` — no legal blocking in this app | Simulated test; documented-only |

### 4.2 Server errors (5xx)

| Code | Title | Meaning | How it can be triggered in Eventify | Status |
|---|---|---|---|---|
| 500 | Internal Server Error | An unexpected condition prevented fulfillment of the request. | Any unhandled exception (`GET /api/_debug/error` throws deliberately); route failures forwarded via `next(err)` | Organic test |
| 501 | Not Implemented | The server does not support required functionality. | Only via `/api/_debug/status/501` — no unimplemented required feature | Simulated test; documented-only |
| 502 | Bad Gateway | An upstream server returned an invalid response. | Only via `/api/_debug/status/502` — no upstream proxy in this deployment | Simulated test; documented-only |
| 503 | Service Temporarily Unavailable | The server cannot handle the request temporarily. | PostgreSQL unreachable (`ECONNREFUSED` on dead port, `08001`/`08003`/`08006`/`57P01`–`57P03`); `GET /api/health` returns 503 + `Retry-After: 30` | Organic test |
| 504 | Gateway Timeout | An upstream server did not respond in time. | Only via `/api/_debug/status/504` — would require a slow upstream/proxy (or pg statement timeout `57014` mapped by the handler) | Simulated test; documented-only |
| 505 | HTTP Version Not Supported | The HTTP protocol version used is not supported. | Cannot be produced organically on Node v24 (a raw `GET / HTTP/2.0` request line is accepted and Express answers 404); available via `/api/_debug/status/505` | Simulated test; documented-only (platform limitation) |
| 506 | Variant Also Negotiates | Content negotiation results in a circular reference. | Only via `/api/_debug/status/506` — no negotiation variants | Simulated test; documented-only |
| 507 | Insufficient Storage | The server cannot store the representation needed. | Handler maps `ENOSPC` (disk full during upload) to 507; in practice only via `/api/_debug/status/507` | Simulated test; documented-only (infra) |
| 508 | Loop Detected | An infinite loop was detected while processing. | Only via `/api/_debug/status/508` — no WebDAV/collection processing | Simulated test; documented-only |
| 510 | Not Extended | Further extensions are required to fulfill the request. | Only via `/api/_debug/status/510` — no extension negotiation | Simulated test; documented-only |
| 511 | Network Authentication Required | The client must authenticate to gain network access. | Only via `/api/_debug/status/511` — captive-portal scenario, not this app | Simulated test; documented-only |

---

## 5. Detailed Description of the Most Important Codes

Each subsection states the **meaning**, a **concrete triggering situation in Eventify**, and the **component that handles it**.

### 400 — Invalid Request

- **Meaning**: The server cannot process the request because it is malformed or fails basic validation.
- **In Eventify**: (a) a JSON body that does not parse (`POST /api/auth/login` with body `{oops`) — normalized from body-parser's `entity.parse.failed`; (b) empty login payload `{}` — required fields missing; (c) PostgreSQL `22P02` (invalid input syntax), `22001` (string too long), `23502` (not-null violation).
- **Handled by**: `backend/src/middleware/errorHandler.js` (normalization table) and the route-level validation in `backend/src/routes/auth.js`.

### 401 — Authentication Required

- **Meaning**: Credentials are missing or invalid; the client must authenticate.
- **In Eventify**: `GET /api/bookings` without an `Authorization` header; `Authorization: Bearer not.a.real.token` (bad signature/expired); a login attempt with the wrong password. Messages are unchanged from the original application.
- **Handled by**: `backend/src/middleware/auth.js` — the 401 branch of `jwt.verify` failure, forwarded through the central handler. The frontend reacts centrally (see Section 7).

### 403 — Access Forbidden

- **Meaning**: The request is understood and the client is identified, but not authorized to perform it.
- **In Eventify**: a **valid** JWT signed with the correct secret whose payload has `role !== 'admin'` is used on an admin-only route such as `GET /api/bookings`. Response body carries `code: "FORBIDDEN"`.
- **Handled by**: `backend/src/middleware/auth.js` — after `jwt.verify` succeeds, the role check produces 403 instead of letting the request through. This is the explicit separation of authentication (401) from authorization (403).

### 404 — Page Not Found

- **Meaning**: The requested resource or endpoint does not exist.
- **In Eventify**: (a) API: `GET /api/tidak-ada` → JSON `{ "status": 404, "code": "NOT_FOUND", "message": "Endpoint GET /api/tidak-ada tidak ditemukan." }`; with `Accept: text/html` the same URL returns the branded HTML error page; (b) SPA: an unknown client route such as `http://localhost:5173/does-not-exist`.
- **Handled by**: `notFoundHandler` in `backend/src/middleware/errorHandler.js` (API); the `*` route → `NotFound` page in `frontend-react/src/App.jsx` (SPA); the dev-only Vite plugin in `frontend-react/vite.config.js` (real 404 status in development); `frontend/404.html` for the legacy static site.

### 405 — Method Not Allowed

- **Meaning**: The path exists but not for this HTTP method; the response must carry an `Allow` header.
- **In Eventify**: `DELETE /api/auth/login` → 405 with header `Allow: POST` and a JSON body. `OPTIONS` requests get 200 + `Allow`; `HEAD` is treated as `GET`.
- **Handled by**: `backend/src/middleware/methodNotAllowed.js` — `buildRouteTable(app)` introspects the Express 4 router stack (`app._router.stack`, mount paths parsed from `layer.regexp`) after all routes are registered; `rejectUnknownMethod(table)` runs after the routes: if the path matches but the method does not, it answers 405 with `Allow`; if nothing matches it calls `next()` to the 404 handler. The builder is wrapped in `try/catch` and degrades to an empty table, so it can never crash startup.

### 406 — Not Acceptable

- **Meaning**: The server cannot produce a response matching the `Accept` header.
- **In Eventify**: `GET /api/packages` with `Accept: application/xml` → 406 JSON, because the API only negotiates `json` and `html`.
- **Handled by**: the `acceptGuard` in `backend/src/middleware/requestGuards.js` (mounted under `/api`).

### 408 — Request Timeout

- **Meaning**: The server timed out waiting for the request to complete.
- **In Eventify**: `GET /api/_debug/sleep?ms=3000` while `REQUEST_TIMEOUT_MS=2000` → 408 after two seconds. In production the default window is 60000 ms.
- **Handled by**: the `requestTimeout()` guard in `backend/src/middleware/requestGuards.js`; the debug sleep route exists only in development (or when `DEBUG_HTTP_ERRORS=1`).

### 409 — Request Conflict

- **Meaning**: The request conflicts with the current state of the target resource.
- **In Eventify**: inserting a second schedule (`POST /api/schedules`) for a booking that already has one violates the database unique index `uq_jadwal_booking ON jadwal(booking_id)`; PostgreSQL raises `23505`, which the central handler maps to 409. Foreign-key violations (`23503`) map to 409 as well.
- **Handled by**: `backend/src/middleware/errorHandler.js` (SQLSTATE normalization) — this is an *organic* conflict produced by a real database constraint, not a hand-thrown error.

### 411 — Length Required

- **Meaning**: The server refuses a body-bearing request that declares no length.
- **In Eventify**: a raw socket `POST /api/auth/login` with `Content-Type: application/json` but neither `Content-Length` nor `Transfer-Encoding`.
- **Handled by**: the `contentLengthRequired` guard in `backend/src/middleware/requestGuards.js` (applies to `POST`/`PUT`/`PATCH`).

### 413 — Content Too Large

- **Meaning**: The request body exceeds the limit the server accepts.
- **In Eventify**: a ~200 KB JSON login body against `express.json`'s default 100 KB limit (body-parser raises `entity.too.large`); an upload over multer's 5 MB `LIMIT_FILE_SIZE`.
- **Handled by**: `backend/src/middleware/errorHandler.js` normalizing body-parser and multer errors; the limits themselves are configured in `backend/src/app.js`.

### 414 — URI Too Long

- **Meaning**: The request target exceeds the server's URL limit.
- **In Eventify**: `GET /api/x?y=aaaa…` with a query string pushing the URL past 2048 characters.
- **Handled by**: the `maxUrlLength(2048)` guard in `backend/src/middleware/requestGuards.js`.

### 415 — Unsupported Media Type

- **Meaning**: The body is in a media type the server does not accept.
- **In Eventify**: `POST /api/auth/login` with `Content-Type: text/plain`; any body that is neither `application/json` nor `multipart/form-data`; a non-image file in an upload field.
- **Handled by**: the `contentTypeGuard` in `backend/src/middleware/requestGuards.js` and multer's `fileFilter` (mapped in `errorHandler.js`).

### 416 — Range Not Satisfiable

- **Meaning**: The requested byte range cannot be satisfied by the resource.
- **In Eventify**: after uploading an image through `POST /api/portfolio` (the test cleans the record up afterwards), requesting the stored file from `/uploads/…` with `Range: bytes=999999999-999999999`.
- **Handled by**: `serve-static`, which serves `/uploads` in `backend/src/app.js`; the status flows through the standard response path unchanged.

### 417 — Expectation Failed

- **Meaning**: The expectation in the `Expect` header cannot be met.
- **In Eventify**: a raw request `GET /api/health` with `Expect: something-weird`.
- **Handled by**: the `expectationGuard` in `backend/src/middleware/requestGuards.js` (rejects any `Expect` value other than `100-continue`); Node also has a native `checkExpectation` behavior for the same header.

### 422 — Unprocessable Content

- **Meaning**: The request is syntactically correct but its content is semantically invalid.
- **In Eventify**: `POST /api/schedules` with `status: "Salah"` — an unknown enum value; likewise invalid schedule date formats and invalid prices. Missing required fields remain 400; only format/enum violations were refined to 422 (user-facing messages unchanged).
- **Handled by**: route validation in `backend/src/routes/schedules.js` (and related routes), raising an `HttpError(422)` through the central handler.

### 429 — Too Many Requests

- **Meaning**: The client exceeded a request rate limit within a time window.
- **In Eventify**: repeated **failed** logins (default limit 10 per 15-minute window, `LOGIN_RATE_LIMIT`); successful logins do not consume the budget because `skipSuccessfulRequests` is enabled. The response carries a `Retry-After` header and respects JSON/HTML negotiation.
- **Handled by**: `loginLimiter` in `backend/src/middleware/rateLimit.js` (uses the pre-installed `express-rate-limit` package). A second, very generous limiter (`apiLimiter`, 500 requests / 15 minutes, `API_RATE_LIMIT`) protects the whole `/api` surface without ever bothering normal usage.

### 431 — Request Header Fields Too Large

- **Meaning**: The request headers exceed the server's size limit.
- **In Eventify**: a raw request carrying an `X-Besar` header of ~18000 characters; Node rejects it with 431 before Express middleware runs.
- **Handled by**: Node's native `max-header-size` behavior (verified; the app does not need to implement it).

### 500 — Internal Server Error

- **Meaning**: An unexpected server condition prevented the request from being fulfilled.
- **In Eventify**: any unhandled exception forwarded with `next(err)` — for example `GET /api/_debug/error` deliberately throws. Before this work, routes leaked `err.message`; now the client receives only a generic message (the thrown text `Simulasi kegagalan…` and the stack trace are **never** sent), while the full error object with stack is written to the server console. Every route `catch { res.status(500).json({ message: err.message }) }` was replaced with `next(err)`.
- **Handled by**: `backend/src/middleware/errorHandler.js`; uncaught failures are additionally logged by `unhandledRejection`/`uncaughtException` handlers added in `backend/src/server.js`.

### 503 — Service Temporarily Unavailable

- **Meaning**: The server is temporarily unable to handle the request (here: dependency outage).
- **In Eventify**: PostgreSQL unreachable — connection codes `ECONNREFUSED`, `ETIMEDOUT`, `ENOTFOUND`, `ECONNRESET`, `57P01`, `57P02`, `57P03`, `08001`, `08003`, `08006` are mapped to 503 with `Retry-After: 30`. `GET /api/health` answers `503` when the database is down (it previously answered 500), and `GET /api/schedules` also returns 503. `backend/src/server.js` now keeps listening even when the initial DB check fails, so clients get a correct 503 instead of a crashed process.
- **Handled by**: `backend/src/middleware/errorHandler.js` (connection-code table) and the health route in `backend/src/app.js`.

---

## 6. How the Error Handling System Works

### 6.1 Backend request pipeline

Order of middleware in `backend/src/app.js`:

1. `trust proxy 1` (required for correct client IPs behind a proxy — also what makes `X-Forwarded-For` respected by the rate limiter).
2. CORS.
3. `express.json()` (default limits unchanged: 100 KB).
4. Static `/uploads`.
5. `apiLimiter` (general rate limit).
6. **Request guards** (`backend/src/middleware/requestGuards.js`, mounted under `/api`): `maxUrlLength` (414) → `expectationGuard` (417) → `contentLengthRequired` (411) → `contentTypeGuard` (415) → `acceptGuard` (406) → `requestTimeout` (408).
7. `GET /api/health`.
8. `loginLimiter` on `/api/auth/login` (429).
9. Existing route mounts (auth, schedules, catalog, portfolio, gallery, bookings) — same order as before; validation refinements only (400 for missing fields, 422 for format/enum violations).
10. Development-only debug routes (`/api/_debug/error`, `/api/_debug/status/:code`, `/api/_debug/sleep`), active only when `NODE_ENV !== 'production'` or `DEBUG_HTTP_ERRORS=1`.
11. `rejectUnknownMethod` (405 + `Allow` registry).
12. `notFoundHandler` (404 with method and path).
13. `errorHandler` — the central handler (replaces the old catch-all that returned 400 for everything).

### 6.2 Normalization rules

`backend/src/middleware/errorHandler.js` converts *any* error into a proper status code:

| Error source | Mapped status |
|---|---|
| `HttpError` instance (from routes/guards) | its own `status`, `code`, `message`, `details`, `retryAfter` |
| body-parser `entity.parse.failed` | 400 |
| body-parser `entity.too.large` | 413 |
| body-parser `encoding.unsupported` | 415 |
| multer `LIMIT_FILE_SIZE` | 413 |
| multer `fileFilter` rejection | 415 |
| multer `LIMIT_UNEXPECTED_FILE` | 400 |
| PostgreSQL `23505` (unique) / `23503` (foreign key) | 409 |
| PostgreSQL `23502` (not null), `22P02`, `22001` | 400 |
| PostgreSQL `57014` (statement timeout) | 504 |
| Connection codes `ECONNREFUSED`, `ETIMEDOUT`, `ENOTFOUND`, `ECONNRESET`, `57P01`, `57P02`, `57P03`, `08001`, `08003`, `08006` | 503 with `Retry-After: 30` |
| `ENOSPC` (disk full) | 507 |
| Explicit `err.status` set by middleware | that status |
| Anything else | 500 |

### 6.3 Content negotiation: JSON vs HTML

The handler calls `req.accepts(['json', 'html'])`:

- **API clients** (JSON) receive `{ status, code, message, details?, retryAfter? }`. The top-level `message` field is preserved so the existing frontend (which reads `payload.message`) keeps working unchanged.
- **Browsers** (HTML) receive the self-contained branded error page from `renderErrorPage()` with the correct HTTP status.

### 6.4 Security rules

- For any status **≥ 500**, the original error message and stack trace are **never** sent to the client — only a generic message. The full error (including stack) is logged server-side via `console.error`.
- All dynamic text embedded in the HTML error page is HTML-escaped (XSS-safe).
- The error page is self-contained: no CDN or external assets, so it renders even when other services fail.
- Verified in tests: responses contain no `node_modules` paths, no SQL fragments, no `" at "` stack frames, and the deliberately thrown message `Simulasi kegagalan…` does not leak (see Section 10).
- `backend/src/server.js` additionally logs `unhandledRejection` and `uncaughtException` so failures are visible even when they bypass Express.

### 6.5 Rate limiting

- `loginLimiter`: 15-minute window, limit `LOGIN_RATE_LIMIT` or 10, counts **only failed** login attempts (`skipSuccessfulRequests`), custom 429 handler that adds `Retry-After` and negotiates JSON/HTML.
- `apiLimiter`: 15-minute window, limit `API_RATE_LIMIT` or 500 — deliberately generous so ordinary usage never trips it.
- Both use `express-rate-limit`, which was already declared in `backend/package.json` but unused before this work (no new dependencies were installed).

### 6.6 Authentication (401) vs authorization (403)

`backend/src/middleware/auth.js`:

- Missing/invalid/expired token → **401** (messages unchanged from the original application).
- Valid token but `role !== 'admin'` → **403** (`FORBIDDEN`) raised through the central handler.

### 6.7 Validation: 400 vs 422

- Missing required fields or syntactically invalid input → **400** (messages unchanged).
- Well-formed but semantically invalid values — schedule date format, status enum, invalid price → **422** (messages unchanged).

### 6.8 Database outage → 503

The server starts even if the initial database check fails (warning in Indonesian), so requests receive a correct **503 + `Retry-After: 30`** instead of a dead process. `GET /api/health` reports `503` when the DB is unreachable (previously 500).

---

## 7. Error Page Architecture

### 7.1 Server-rendered HTML page (backend)

`backend/src/utils/errorPage.js` exports `renderErrorPage(status, { code, message, retryAfter })`:

- Self-contained branded HTML: Eventify teal gradient (`#104f55` → `#32746d`), the status code displayed large, an inline SVG icon per error category (lock/clock/search/wrench), responsive layout, **no CDN or external assets**.
- Buttons: **Back to Home** (from the `CLIENT_URL` environment variable, default `http://localhost:5173`), **Go Back**, **Try Again** (shown for 5xx and 429), **Contact Support** (from `SUPPORT_EMAIL`).
- All dynamic text is HTML-escaped.

The catalog of titles/descriptions lives in `backend/src/utils/httpErrors.js` (`ERROR_CATALOG`): English title and description, category (`client`/`server`), a reachability note, Indonesian default messages, `UPPER_SNAKE` code slugs (e.g., `NOT_FOUND`, `FORBIDDEN`), and a factory function for every code.

### 7.2 React error pages (frontend)

| File | Role |
|---|---|
| `src/services/httpError.js` | `HttpError` class (`status`, `code`, `details`, `retryAfter`), `httpErrorFrom(res, payload)`, session-expired event constant `UNAUTHORIZED_EVENT = 'eventify:session-expired'` |
| `src/services/api.js` | `apiFetch` throws `HttpError` with the real status; any 401 **except** `/auth/login` dispatches the session-expired event (login failures stay inline on the login page) |
| `src/services/scheduleService.js` | `handleResponse` throws `HttpError`; messages remain readable by existing callers |
| `src/components/errors/errorCatalog.js` | Centralized map of **14 statuses** (400, 401, 403, 404, 405, 408, 409, 422, 429, 500, 502, 503, 504, 505) with exact assignment titles, one-sentence English descriptions, and a button set per status; `getErrorEntry(status)` falls back to the 500 entry |
| `src/components/errors/ErrorPage.jsx` + `src/styles/errors.css` | **One reusable full-screen error page**: large gradient status code, inline SVG icon per category, English title + description, buttons (Back to Home / Go Back / Try Again / Contact Support) chosen from the catalog, Eventify logo, responsive (desktop/tablet/mobile), works without router context |
| `src/components/errors/ErrorBoundary.jsx` | Class boundary, outermost in `App`; a render crash shows the 500 page (Try Again = reload); logs to `console` only, never displays stack traces |
| `src/pages/errors/*.jsx` | Thin wrappers: `NotFound` (404, route `*`), `Unauthorized` (401, clears session → `/login`), `Forbidden` (403, clears session → `/login`), `ServerError` (500) |

### 7.3 Which page appears for which situation

| Situation | Page shown | HTTP status |
|---|---|---|
| Unknown API endpoint, JSON client | JSON `{status, code, message}` | 404 |
| Unknown API endpoint, browser (`Accept: text/html`) | Server-rendered branded page | 404 |
| Unknown SPA route (development) | React `NotFound` page, **real 404 status** via Vite plugin | 404 |
| Unknown SPA route (production, Vercel) | React `NotFound` page, rewrite returns **200** (documented limitation) | 200 (status), custom page |
| 401 from any API except login | Session cleared → full-screen `Unauthorized` page | 401 |
| Logged in with role ≠ admin | `Forbidden` page | 403 |
| React render crash | `ErrorBoundary` → `ServerError` page | 500 (client-side) |
| Backend 5xx/4xx to a browser | Server-rendered branded page | matching status |
| Legacy static site, missing file | `frontend/404.html` | 404 (host-dependent) |

### 7.4 Deep links and status codes

- **Development**: `frontend-react/vite.config.js` adds a dev-only plugin — GET/HEAD HTML navigations to unknown paths (not a known route, no file extension, not a Vite internal) respond with a **real HTTP 404 status** while still serving `index.html`, so React boots and renders the custom `NotFound` page.
- **Production**: `frontend-react/vercel.json` rewrites all paths to `/index.html` so deep links keep working. **Documented limitation**: this fallback answers 200 for unknown paths; a genuine 404 status exists only in development.
- `frontend/404.html` is a self-contained branded 404 page for the legacy static site.

---

## 8. Files Created and Modified

### Backend — created

| File | Purpose |
|---|---|
| `backend/src/utils/httpErrors.js` | `HttpError` class, `ERROR_CATALOG` for all assignment codes, Indonesian default messages, factory functions |
| `backend/src/utils/errorPage.js` | `renderErrorPage()` — self-contained branded HTML error page (XSS-escaped, no external assets) |
| `backend/src/middleware/errorHandler.js` | Central handler: normalization table, JSON/HTML negotiation, secure 5xx responses, `notFoundHandler`, `methodNotAllowed(allow)` factory |
| `backend/src/middleware/requestGuards.js` | Guards for 414 / 417 / 411 / 415 / 406 / 408 |
| `backend/src/middleware/rateLimit.js` | `loginLimiter` (429 on repeated failed logins) and `apiLimiter` (general API limit) |
| `backend/src/middleware/methodNotAllowed.js` | `buildRouteTable(app)` + `rejectUnknownMethod(table)` → 405 with `Allow` header |
| `backend/tests/http-errors.test.js` | Automated suite: 24 test cases, spawns real server instances (ports 5077 and 5078) |

### Backend — modified

| File | Change |
|---|---|
| `backend/package.json` | `test` script → `node --test tests/*` |
| `backend/src/app.js` | New middleware order, health 503, debug routes, `rejectUnknownMethod`, `notFoundHandler`, central `errorHandler` |
| `backend/src/server.js` | Starts even if initial DB check fails; `unhandledRejection`/`uncaughtException` logging |
| `backend/src/middleware/auth.js` | 403 for valid token with non-admin role (401 unchanged) |
| `backend/src/routes/auth.js` | `next(err)` instead of leaking `err.message` |
| `backend/src/routes/schedules.js` | `next(err)`; format/enum validation → 422 |
| `backend/src/routes/catalog.js` | `next(err)` instead of leaking `err.message` |
| `backend/src/routes/portfolio.js` | `next(err)` instead of leaking `err.message` |
| `backend/src/routes/gallery.js` | `next(err)` instead of leaking `err.message` |
| `backend/src/routes/bookings.js` | `next(err)` instead of leaking `err.message` |

### Frontend (`frontend-react`) — created

| File | Purpose |
|---|---|
| `src/services/httpError.js` | Client `HttpError` class and helpers |
| `src/components/errors/errorCatalog.js` | 14-status page catalog with titles, descriptions, button sets |
| `src/components/errors/ErrorPage.jsx` | Reusable full-screen error page component |
| `src/components/errors/ErrorBoundary.jsx` | Render-crash boundary → 500 page |
| `src/pages/errors/NotFound.jsx` | 404 wrapper (route `*`) |
| `src/pages/errors/Unauthorized.jsx` | 401 wrapper (clears session → `/login`) |
| `src/pages/errors/Forbidden.jsx` | 403 wrapper (clears session → `/login`) |
| `src/pages/errors/ServerError.jsx` | 500 wrapper |
| `src/styles/errors.css` | Responsive styling for the error pages |
| `frontend-react/vercel.json` | SPA rewrite for deep links in production |

### Frontend — modified

| File | Change |
|---|---|
| `src/App.jsx` | react-router-dom routes, role gate → Forbidden, centralized 401 → Unauthorized page, `ErrorBoundary` wraps the router; `onNavigate(id)` contract preserved (Navbar/Sidebar/pages untouched) |
| `src/services/api.js` | `apiFetch` throws `HttpError` with status; session-expired event on 401 except `/auth/login` |
| `src/services/scheduleService.js` | `handleResponse` throws `HttpError` |
| `frontend-react/vite.config.js` | Dev-only plugin returning real 404 status for unknown HTML routes |

### Other

| File | Purpose |
|---|---|
| `frontend/404.html` | Branded 404 page for the legacy static site |
| `docs/HTTP_ERROR_CODES_DOCUMENTATION.md` | This document |
| `docs/HTTP_ERROR_CODES_TESTING.md` | Test report |

No dependencies were installed or upgraded: `react-router-dom` and `express-rate-limit` were already declared in `package.json` but unused before this work.

---

## 9. Testing Procedures

### 9.1 Running the updated application

**Prerequisites**

- Node.js 18+ (tests were executed on Node v24.21.0).
- PostgreSQL running with database `eventify_db`, configured in `backend/.env`:
  `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`.
- Optional environment variables: `PORT`, `CLIENT_URL`, `SUPPORT_EMAIL`, `REQUEST_TIMEOUT_MS`, `LOGIN_RATE_LIMIT`, `API_RATE_LIMIT`, `DEBUG_HTTP_ERRORS`.

**Backend**

```powershell
cd "C:\Users\LENOVO LOQ\GitHub\Event-Organizer-Eventify\backend"
npm install
node src/server.js        # http://localhost:5000
# alternatives:
npm run dev               # nodemon
npm test                  # HTTP error test suite (see 9.2)
```

**Frontend**

```powershell
cd "C:\Users\LENOVO LOQ\GitHub\Event-Organizer-Eventify\frontend-react"
npm install
npm run dev               # http://localhost:5173
```

API base URL defaults to `http://localhost:5000/api` and can be overridden with `VITE_API_URL`.

### 9.2 Running the automated suite

```powershell
cd backend
npm test
```

The script runs `node --test tests/*` using **Node built-ins only** (`node:test`, `node:assert`, `fetch`, `net`, `http`, `child_process`) plus already-installed dependencies. The suite:

1. Creates a throwaway admin account and computes fixtures (a booking that already has a schedule, for the 409 conflict).
2. **Spawns two real server instances**: port **5077** with the normal database, and port **5078** with `DB_PORT=5999` (a dead port) to simulate a database outage for 503.
3. Runs requests against them, including **raw TCP socket** requests for statuses that `fetch` cannot express (411, 417, 431, 505): malformed framing, unsupported `Expect`, an 18 KB header, and an `HTTP/2.0` request line.
4. Prints a summary table (`=== RINGKASAN STATUS HTTP ===`) of expected vs actual status for every check, and fails if any recorded check failed (the 505 row is recorded as N/A, not as a failure).
5. Cleans up the test admin, uploaded files, and both server processes.

The suite sets `REQUEST_TIMEOUT_MS=2000` so the 408 timeout test is fast.

### 9.3 Manual reproduction with curl

With the backend running on `:5000`:

```powershell
# 404 JSON and HTML
curl.exe http://localhost:5000/api/tidak-ada
curl.exe -H "Accept: text/html" http://localhost:5000/api/tidak-ada -o page404.html

# 405 with Allow header
curl.exe -X DELETE -i http://localhost:5000/api/auth/login

# 406 unsupported Accept
curl.exe -H "Accept: application/xml" http://localhost:5000/api/packages

# 400 and 401
curl.exe -X POST -H "Content-Type: application/json" -d "{}" http://localhost:5000/api/auth/login
curl.exe http://localhost:5000/api/bookings

# 413 oversized body (~200 KB)
curl.exe -X POST -H "Content-Type: application/json" -d ("{""password"":""" + ("x" * 200000) + """}") http://localhost:5000/api/auth/login

# 500 without leaking internals (browser or curl with HTML accept)
curl.exe -H "Accept: text/html" http://localhost:5000/api/_debug/error -o page500.html
curl.exe http://localhost:5000/api/_debug/error

# 503 simulation of any catalog code (development only)
curl.exe http://localhost:5000/api/_debug/status/502
curl.exe -H "Accept: text/html" http://localhost:5000/api/_debug/status/503 -o page503.html

# 429: repeat failed logins (wrong password) more than LOGIN_RATE_LIMIT (default 10) times
1..12 | ForEach-Object { curl.exe -X POST -H "Content-Type: application/json" -d '{"email":"x@y.z","password":"wrong"}' -o NUL -w "%{http}`n" http://localhost:5000/api/auth/login }
```

### 9.4 Debug / simulation endpoints

Active **only in development** (`NODE_ENV !== 'production'`) or when `DEBUG_HTTP_ERRORS=1`:

| Endpoint | Purpose |
|---|---|
| `GET /api/_debug/error` | Throws an exception → exercises the real 500 path (generic message in response, full stack in server console) |
| `GET /api/_debug/status/:code` | Flows any catalog code through the *real* central handler (JSON or HTML negotiation) — used for codes with no organic trigger |
| `GET /api/_debug/sleep?ms=N` | Sleeps N ms — used for the 408 timeout test |

---

## 10. Testing Results

### 10.1 Automated suite — execution summary

- Command: `cd backend && npm test` (`node --test tests/*`)
- Result: **tests 24 | pass 24 | fail 0**

Summary rows (expected vs actual), exactly as recorded by the suite:

| Test | Expected | Actual |
|---|---|---|
| 400 malformed JSON body | 400 | 400 |
| 400 empty login fields | 400 | 400 |
| 401 no token / garbage token / wrong password | 401 | 401 |
| 403 valid token role:'user' on /api/bookings | 403 | 403 |
| 404 unknown endpoint JSON | 404 | 404 |
| 404 unknown endpoint Accept:text/html → branded HTML page (contains 404, no internals) | 404 | 404 |
| 405 DELETE /api/auth/login + Allow: POST | 405 | 405 |
| 406 Accept: application/xml | 406 | 406 |
| 408 sleep 3000 ms with REQUEST_TIMEOUT_MS=2000 | 408 | 408 |
| 409 duplicate jadwal (unique index uq_jadwal_booking) | 409 | 409 |
| 411 raw POST without Content-Length/Transfer-Encoding | 411 | 411 |
| 413 ~200 KB JSON body (express.json 100 kb limit) | 413 | 413 |
| 414 URL > 2048 chars | 414 | 414 |
| 415 Content-Type: text/plain | 415 | 415 |
| 416 Range: bytes=999999999- on uploaded file (serve-static) | 416 | 416 |
| 417 raw request Expect: something-weird | 417 | 417 |
| 422 schedule status:'Salah' (semantic validation) | 422 | 422 |
| 429 repeated failed logins until limiter trips (+Retry-After) | 429 | 429 |
| 431 raw ~18 KB header (Node native header limit) | 431 | 431 |
| 500 GET /api/_debug/error — generic message, thrown message "Simulasi kegagalan..." NOT leaked, no stack | 500 | 500 |
| 503 health + schedules on instance with dead DB port (+Retry-After) | 503 | 503 |
| 505 raw `GET / HTTP/2.0` | 505 | **404 — N/A: Node v24 accepts the request line and Express answers 404; recorded honestly, NOT counted as pass** |
| Simulated /api/_debug/status/:code for 402,407,410,412,418,421,423,424,425,426,428,431,451,501,502,504,506,507,508,510,511 | each exact status + {status,code,message} | all match |
| Simulated 500 with Accept:text/html → HTML page containing "Internal Server Error" | 500 HTML | pass |
| Regression: GET /api/health 200; admin login 200 token; GET /api/schedules with token 200 array; GET /api/packages 200 | 200 | 200 |

### 10.2 Manual smoke checks (backend on :5000, Vite on :5173, both run live then stopped)

| Check | Result |
|---|---|
| `GET /api/health` | 200 `{"status":"ok","database":"connected"}` |
| `GET /api/tidak-ada` | 404 `{"status":404,"code":"NOT_FOUND","message":"Endpoint GET /api/tidak-ada tidak ditemukan."}` |
| Same URL with `Accept: text/html` | HTTP 404, `content-type: text/html`, branded page contains "404" |
| `DELETE /api/auth/login` | HTTP 405, header `Allow: POST`, JSON body |
| `GET /api/packages` with `Accept: application/xml` | 406 |
| `POST /api/auth/login {}` | 400 |
| `GET /api/bookings` (no token) | 401 |
| POST 200 KB JSON | 413 |
| `GET /api/_debug/status/502` / `/505` / `/418` | 502 / 505 / 418 JSON (505 and 418 simulation verified manually) |
| `GET /api/_debug/error` | 500 with generic message only; server console logged the full error with stack (server-side logging verified) |
| Vite dev `/` | 200 |
| Vite dev `/booking` (deep link) | 200 |
| Vite dev `/halaman-tidak-ada` | **HTTP 404** while the body still contains `id="root"` (SPA boots and React renders the custom NotFound page) |
| Vite dev `/src/main.jsx` | 200 (Vite internals intact) |
| Vite dev `/login` | 200 |
| `npm run build` in `frontend-react` | success (44 modules, built in ~400 ms) |
| `npx eslint` on all new/modified frontend files | exit 0, clean |
| Server-side 5xx logging | full error objects appear in the server console; generic messages only in HTTP responses |

> Note: a full `npm run lint` reports **one pre-existing error** in the untouched `src/pages/Services.jsx` line 47 (`react-hooks/set-state-in-effect`) that existed before this work; it is not caused by these changes.

---

## 11. Screenshot Instructions

> **All screenshots must be captured by the student in the final environment** with the backend (`:5000`) and frontend (`:5173`) running. The steps below reproduce each major error page; commands marked *(verified)* were already executed during development, the rest must be captured for the report.

### 11.1 404 — Page Not Found

1. Start both servers, then open **http://localhost:5173/does-not-exist** in the browser.
2. Screenshot: the React `NotFound` page **and** the DevTools → Network tab showing **Status 404** (development only — the Vite plugin supplies the real status). *(status verified)*
3. Backend variant (verified):

```powershell
curl.exe -H "Accept: text/html" http://localhost:5000/api/tidak-ada -o page404.html
# open page404.html in a browser for the branded server-rendered 404 page
```

### 11.2 401 — Authentication Required

1. Log in normally, then open DevTools → Application → Local Storage → `http://localhost:5173` and **delete the key `eventify_admin_session`** (or edit the stored token so it becomes invalid).
2. Click any navigation item (e.g., Booking) — the app clears the session and shows the full-screen **Unauthorized (401)** page. Screenshot it.
3. Backend variant (verified status):

```powershell
curl.exe http://localhost:5000/api/bookings -i          # 401 JSON
curl.exe -H "Accept: text/html" http://localhost:5000/api/bookings -o page401.html
```

### 11.3 403 — Access Forbidden

1. A valid token whose `role` is not `admin` is required. The automated suite generates one with `jwt.sign({ ...role: 'user' }, JWT_SECRET)`. Reproduce from the shell:

```powershell
# in backend/ with .env loaded, sign a user-role token, then:
curl.exe -H "Authorization: Bearer <USER_TOKEN>" -H "Accept: text/html" http://localhost:5000/api/bookings -o page403.html
```

2. Frontend variant: sign in with a **non-admin** account — `App.jsx` renders the full-screen **Forbidden (403)** page. Screenshot it (requires a non-admin account in the database).

### 11.4 500 — Internal Server Error

1. Development only: open **http://localhost:5000/api/_debug/error** in the browser (browsers send `Accept: text/html`, so the branded 500 page is rendered). Screenshot it.
2. Verify no internals are shown: view source — the response must contain a generic message only (no `Simulasi kegagalan…`, no stack). Meanwhile, the backend console shows the full error with stack — screenshot the terminal too. *(verified)*
3. JSON variant: `curl.exe http://localhost:5000/api/_debug/error`

### 11.5 429 — Too Many Requests

1. With the backend running, send more than `LOGIN_RATE_LIMIT` (default **10**) failed logins within 15 minutes:

```powershell
1..12 | ForEach-Object { curl.exe -X POST -H "Content-Type: application/json" -d '{"email":"x@y.z","password":"wrong"}' -i http://localhost:5000/api/auth/login }
```

2. The last response is **429** with a `Retry-After` header — screenshot it.
3. HTML page variant: add `-H "Accept: text/html" -o page429.html` and open the file.

### 11.6 Other pages (server-rendered)

```powershell
curl.exe -H "Accept: text/html" http://localhost:5000/api/tidak-ada            -o p404.html
curl.exe -X DELETE -H "Accept: text/html" http://localhost:5000/api/auth/login  -o p405.html
curl.exe -H "Accept: text/html" http://localhost:5000/api/_debug/status/503    -o p503.html
curl.exe -H "Accept: text/html" http://localhost:5000/api/_debug/status/502    -o p502.html
curl.exe -H "Accept: application/xml" http://localhost:5000/api/packages       # 406 JSON (an HTML client cannot trigger 406)
```

Open each `.html` file in the browser and screenshot. Debug endpoints work only in development (or with `DEBUG_HTTP_ERRORS=1`).

---

## 12. Honest Limitations

1. **No automated browser test for the React 401/403/500 pages.** Browser automation was not available in this environment. These pages are **code-verified, build-verified, and lint-verified** only — they were not exercised in an automated browser session. In contrast, the **404 page WAS verified end-to-end with a real HTTP status** through the Vite dev plugin (HTTP 404 with `id="root"` in the body).
2. **505 cannot be produced organically on Node v24.** A raw `GET / HTTP/2.0` request line is accepted by Node and Express answers **404** — recorded honestly as N/A, not counted as a pass. The 505 code itself is fully implemented and verified through the simulation endpoint (suite + manual check).
3. **Infrastructure codes have no real trigger here.** 402 (payments), 407 (proxy auth), 421 (misdirected request via connection reuse), 502/504 (upstream gateway), and 511 (captive portal) require infrastructure that does not exist in this deployment. Their handling is implemented in the catalog/central handler and verified through `/api/_debug/status/:code`, with the limitation documented in the catalog's `reachable` note. 418 is an informational/joke status (RFC 2324) — simulation only.
4. **Production SPA fallback returns 200.** `frontend-react/vercel.json` rewrites all paths to `/index.html`; unknown production URLs therefore return HTTP 200 with the custom NotFound page rendered client-side. A genuine 404 status is available in development only.
5. **Simulated ≠ organic.** Codes tested via `/api/_debug/status/:code` flow through the *same* central handler as real errors (same normalization, negotiation, and HTML rendering), but no business path in the application naturally produces them. This distinction is kept explicitly in Sections 4 and 10.
6. **431, 416, and parts of 413/417 are native behaviors** (Node header limit, serve-static Range handling, body-parser limits, Node `checkExpectation`). They are verified, but implemented by the underlying libraries rather than by application code — the application's contribution is ensuring these paths are reachable and consistent with the rest of the system.
7. **The `429` test isolates limiter buckets with `X-Forwarded-For`** (documented behavior because `trust proxy = 1` is set), so regression checks from `127.0.0.1` keep a fresh bucket.
8. **One pre-existing lint error** exists in `frontend-react/src/pages/Services.jsx` line 47 (`react-hooks/set-state-in-effect`), present before this work; all new/modified frontend files lint clean.

---

## 13. Conclusion

Eventify now implements a **complete, catalog-driven HTTP error handling system across the 4xx and 5xx families**:

- **Backend**: a single `HttpError` + `ERROR_CATALOG` source of truth, request guards (414/417/411/415/406/408), a method registry (405 + `Allow`), a 404 handler, a central error handler that normalizes framework/database/connection errors into correct statuses, JSON/HTML content negotiation, rate limiting (429), a real 401/403 split, database-outage → 503 with `Retry-After`, and — most importantly — **no internal details ever leak in 5xx responses** while full errors are logged server-side.
- **Frontend**: HTTP status codes are preserved in a client `HttpError`, one reusable branded `ErrorPage` driven by a 14-status catalog, an `ErrorBoundary` for render crashes, dedicated 401/403/404/500 pages, and a Vite dev plugin that gives deep links a genuine 404 status.
- **Verification**: 24/24 automated tests pass against real server instances (including a simulated database outage and raw-socket protocol tests), plus manual smoke checks on the backend and Vite dev server, plus a clean production build and lint of all new frontend code.

All 40 assignment status codes are accounted for and honestly classified: 19 organically tested, 21 verified through controlled simulation, with platform/infrastructure limitations (505 on Node v24, payment/proxy/gateway codes, production SPA 200 fallback, and the lack of automated browser tests for three React pages) stated explicitly rather than glossed over.
