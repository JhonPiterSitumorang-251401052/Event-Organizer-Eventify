# HTTP Error Codes — Test Report (Eventify)

> University group assignment — comprehensive HTTP error code handling (4xx + 5xx)
> Repository: https://github.com/JhonPiterSitumorang-251401052/Event-Organizer-Eventify
> Test suite: `backend/tests/http-errors.test.js`

---

## 1. Test Environment

| Item | Value |
|---|---|
| Operating system | Windows |
| Node.js | v24.21.0 |
| PostgreSQL | 18 |
| Main backend instance | `http://localhost:5000` (manual smoke checks) |
| Test instance A (normal DB) | port **5077** (spawned by the suite) |
| Test instance B (dead DB, `DB_PORT=5999`) | port **5078** (spawned by the suite, for 503) |
| Vite dev server | `http://localhost:5173` |
| Test timeout setting | `REQUEST_TIMEOUT_MS=2000` (suite-wide, makes the 408 test fast) |
| Test framework | Node built-ins only (`node:test`, `node:assert`, `fetch`, `net`, `http`, `child_process`) + already-installed dependencies (`pg`, `bcryptjs`, `jsonwebtoken`, `dotenv`) |
| New dependencies installed | **none** |

---

## 2. Test Suite Execution Summary

| Item | Value |
|---|---|
| Command | `cd backend && npm test` (script: `node --test tests/*`) |
| Result | **tests 24 · pass 24 · fail 0** |
| Server instances | 2 spawned real instances (5077 normal, 5078 with dead DB port) |
| Raw-socket tests | 411, 417, 431, 505 (sent over TCP directly, bypassing `fetch`) |
| Summary output | printed table `=== RINGKASAN STATUS HTTP ===` (expected vs actual per check) |

---

## 3. Main Test Results

Columns: **ID** · **Test scenario** · **HTTP method & endpoint** · **Expected status** · **Actual status** · **Expected result** · **Actual result** · **Pass/Fail**

### 3.1 Automated backend suite (spawned instances, ports 5077 / 5078)

| ID | Test scenario | HTTP method & endpoint | Expected status | Actual status | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|---|---|
| BE-01 | Malformed JSON body | POST `/api/auth/login` (body `{oops`) | 400 | 400 | JSON error object with `message` | 400 JSON with `message` | Pass |
| BE-02 | Empty login fields (missing required fields) | POST `/api/auth/login` (body `{}`) | 400 | 400 | 400 validation error, JSON with `message` | 400 JSON with `message` | Pass |
| BE-03 | Missing token | GET `/api/bookings` (no Authorization) | 401 | 401 | 401 JSON with `message` | 401 JSON with `message` | Pass |
| BE-04 | Garbage token | GET `/api/bookings` (`Bearer not.a.real.token`) | 401 | 401 | 401 JSON with `message` | 401 JSON with `message` | Pass |
| BE-05 | Wrong password | POST `/api/auth/login` (valid email, wrong password) | 401 | 401 | 401 JSON with `message` | 401 JSON with `message` | Pass |
| BE-06 | Valid token, non-admin role | GET `/api/bookings` (`role:'user'` JWT) | 403 | 403 | 403 JSON, `code = FORBIDDEN` | 403 JSON, `code = FORBIDDEN` | Pass |
| BE-07 | Unknown endpoint, JSON client | GET `/api/tidak-ada` | 404 | 404 | JSON `NOT_FOUND`, `content-type: application/json` | JSON NOT_FOUND, `application/json` | Pass |
| BE-08 | Unknown endpoint, HTML client | GET `/api/tidak-ada` (`Accept: text/html`) | 404 | 404 | branded HTML page containing "404", no internal paths/SQL | page contains `404`; no `node_modules`, no `SELECT` | Pass |
| BE-09 | Method not allowed on existing route | DELETE `/api/auth/login` | 405 | 405 | 405 JSON + `Allow` header containing `POST` | 405, `Allow: POST` present | Pass |
| BE-10 | Unsupported `Accept` header | GET `/api/packages` (`Accept: application/xml`) | 406 | 406 | 406 JSON with `message` | 406 JSON with `message` | Pass |
| BE-11 | Request timeout (sleep 3000 ms, limit 2000 ms) | GET `/api/_debug/sleep?ms=3000` (`REQUEST_TIMEOUT_MS=2000`) | 408 | 408 | 408 JSON with `message` | 408 JSON with `message` | Pass |
| BE-12 | Duplicate schedule for same booking (unique index `uq_jadwal_booking`) | POST `/api/schedules` (duplicate `booking_id`, admin token) | 409 | 409 | 409 JSON from pg `23505` via central handler | 409 JSON with `message` | Pass |
| BE-13 | POST without `Content-Length`/`Transfer-Encoding` (raw TCP socket) | POST `/api/auth/login` (raw framing) | 411 | 411 | raw HTTP response line `411` | `HTTP/1.1 411` | Pass |
| BE-14 | Oversized JSON body ~200 KB (limit 100 kb) | POST `/api/auth/login` (200 KB body) | 413 | 413 | 413 from body-parser `entity.too.large` | 413 JSON with `message` | Pass |
| BE-15 | URL longer than 2048 characters | GET `/api/x?y=` + 3000 chars | 414 | 414 | 414 from `maxUrlLength` guard | 414 JSON with `message` | Pass |
| BE-16 | Unsupported `Content-Type` | POST `/api/auth/login` (`Content-Type: text/plain`) | 415 | 415 | 415 from `contentTypeGuard` | 415 JSON with `message` | Pass |
| BE-17 | Unsatisfiable `Range` on uploaded file (after real `POST /api/portfolio` upload) | GET `/uploads/<file>` (`Range: bytes=999999999-999999999`) | 416 | 416 | 416 from serve-static | 416 | Pass |
| BE-18 | Unsupported `Expect` header (raw TCP socket) | GET `/api/health` (`Expect: something-weird`) | 417 | 417 | raw HTTP response line `417` | `HTTP/1.1 417` | Pass |
| BE-19 | Semantic validation: unknown status enum | POST `/api/schedules` (`status: "Salah"`) | 422 | 422 | 422 JSON from validation | 422 JSON with `message` | Pass |
| BE-20 | Repeated failed logins until limiter trips | POST `/api/auth/login` ×≤25 (`X-Forwarded-For: 10.9.9.9`) | 429 | 429 | 429 JSON + `Retry-After` header | 429, `Retry-After` present | Pass |
| BE-21 | Oversized header ~18 KB (raw TCP socket) | GET `/api/health` (`X-Besar:` 18000 chars) | 431 | 431 | native Node header-limit response `431` | `HTTP/1.1 431` | Pass |
| BE-22 | Unhandled exception without leaking internals | GET `/api/_debug/error` | 500 | 500 | generic message only; thrown message `Simulasi kegagalan...` and stack NOT in response | message absent, no `" at "` stack; full error logged server-side | Pass |
| BE-23 | Database unreachable (instance on port 5078, `DB_PORT=5999`) | GET `/api/health` and GET `/api/schedules` (admin token) | 503 | 503 | 503 JSON + `Retry-After` on both endpoints | 503 with `Retry-After` on both | Pass |
| BE-24 | Unsupported HTTP version (raw TCP socket `GET / HTTP/2.0`) | GET `/` | 505 | **404** | 505 | Node v24 accepts the request line and Express answers 404 — recorded honestly, **not counted as pass or fail** | **N/A** |

### 3.2 Regression checks (same suite, normal instance)

| ID | Test scenario | HTTP method & endpoint | Expected status | Actual status | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|---|---|
| RG-01 | Health endpoint unaffected | GET `/api/health` | 200 | 200 | `{"status":"ok"}` | `status = ok` | Pass |
| RG-02 | Admin login unaffected | POST `/api/auth/login` | 200 | 200 | token returned | token is a string | Pass |
| RG-03 | Schedules list with token | GET `/api/schedules` (admin token) | 200 | 200 | non-empty array | array, length > 0 | Pass |
| RG-04 | Packages list unaffected | GET `/api/packages` | 200 | 200 | array | array returned | Pass |

### 3.3 Manual smoke checks — backend (main instance on `:5000`)

| ID | Test scenario | HTTP method & endpoint | Expected status | Actual status | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|---|---|
| MN-01 | Health check | GET `/api/health` | 200 | 200 | `{"status":"ok","database":"connected"}` | exact body as expected | Pass |
| MN-02 | Unknown endpoint (JSON) | GET `/api/tidak-ada` | 404 | 404 | `NOT_FOUND` body naming method + path | `{"status":404,"code":"NOT_FOUND","message":"Endpoint GET /api/tidak-ada tidak ditemukan."}` | Pass |
| MN-03 | Unknown endpoint (HTML) | GET `/api/tidak-ada` (`Accept: text/html`) | 404 | 404 | `text/html`, branded page contains `404` | HTTP 404, `text/html`, page contains `404` | Pass |
| MN-04 | Wrong method | DELETE `/api/auth/login` | 405 | 405 | `Allow: POST` + JSON body | `Allow: POST`, JSON body | Pass |
| MN-05 | Unsupported `Accept` | GET `/api/packages` (`Accept: application/xml`) | 406 | 406 | 406 | 406 | Pass |
| MN-06 | Empty login body | POST `/api/auth/login` (`{}`) | 400 | 400 | 400 | 400 | Pass |
| MN-07 | Missing token | GET `/api/bookings` | 401 | 401 | 401 | 401 | Pass |
| MN-08 | Oversized JSON body | POST 200 KB JSON | 413 | 413 | 413 | 413 | Pass |
| MN-09 | Simulated 502 | GET `/api/_debug/status/502` | 502 | 502 | 502 JSON | 502 JSON | Pass |
| MN-10 | Simulated 505 | GET `/api/_debug/status/505` | 505 | 505 | 505 JSON (also verified manually) | 505 JSON | Pass |
| MN-11 | Simulated 418 | GET `/api/_debug/status/418` | 418 | 418 | 418 JSON (also verified manually) | 418 JSON | Pass |
| MN-12 | Unhandled error + server-side logging | GET `/api/_debug/error` | 500 | 500 | generic message only in response; full error with stack in server console | generic message in response, stack in console (verified) | Pass |

### 3.4 Frontend checks (Vite dev server on `:5173`)

| ID | Test scenario | HTTP method & endpoint | Expected status | Actual status | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|---|---|
| FW-01 | Root route loads | GET `/` | 200 | 200 | app shell served | 200 | Pass |
| FW-02 | Deep link works | GET `/booking` | 200 | 200 | SPA route served | 200 | Pass |
| FW-03 | Unknown path returns real 404 status (dev plugin) | GET `/halaman-tidak-ada` | 404 | 404 | HTTP 404 while body still contains `id="root"` (SPA boots, React renders custom NotFound page) | HTTP 404, body contains `id="root"` | Pass |
| FW-04 | Vite internal files untouched | GET `/src/main.jsx` | 200 | 200 | module served | 200 | Pass |
| FW-05 | Login route loads | GET `/login` | 200 | 200 | app shell served | 200 | Pass |
| FW-06 | Frontend build | `npm run build` in `frontend-react` | exit 0 | exit 0 | build succeeds | success: 44 modules, built in ~400 ms | Pass |
| FW-07 | Frontend lint (all new/modified files) | `npx eslint` | exit 0 | exit 0 | no errors | exit 0, clean | Pass |

---

## 4. Simulated Status Codes (`GET /api/_debug/status/:code`)

These codes have no organic trigger in Eventify (no payment gateway, proxy, captive portal, etc.). Each request flows through the **same central error handler** as real errors — same normalization, same JSON/HTML negotiation, same error page — and must return the exact status plus a body of `{ status, code, message }`.

| Code | Endpoint | Expected | Actual | Result |
|---|---|---|---|---|
| 402 | GET `/api/_debug/status/402` | 402 + `{status,code,message}` | 402, body matches | Pass |
| 407 | GET `/api/_debug/status/407` (via `node:http`, see Notes) | 407 + `{status,code,message}` | 407, body matches | Pass |
| 410 | GET `/api/_debug/status/410` | 410 + `{status,code,message}` | 410, body matches | Pass |
| 412 | GET `/api/_debug/status/412` | 412 + `{status,code,message}` | 412, body matches | Pass |
| 418 | GET `/api/_debug/status/418` | 418 + `{status,code,message}` | 418, body matches (also verified manually — MN-11) | Pass |
| 421 | GET `/api/_debug/status/421` | 421 + `{status,code,message}` | 421, body matches | Pass |
| 423 | GET `/api/_debug/status/423` | 423 + `{status,code,message}` | 423, body matches | Pass |
| 424 | GET `/api/_debug/status/424` | 424 + `{status,code,message}` | 424, body matches | Pass |
| 425 | GET `/api/_debug/status/425` | 425 + `{status,code,message}` | 425, body matches | Pass |
| 426 | GET `/api/_debug/status/426` | 426 + `{status,code,message}` | 426, body matches | Pass |
| 428 | GET `/api/_debug/status/428` | 428 + `{status,code,message}` | 428, body matches | Pass |
| 431 | GET `/api/_debug/status/431` | 431 + `{status,code,message}` | 431, body matches | Pass |
| 451 | GET `/api/_debug/status/451` | 451 + `{status,code,message}` | 451, body matches | Pass |
| 501 | GET `/api/_debug/status/501` | 501 + `{status,code,message}` | 501, body matches | Pass |
| 502 | GET `/api/_debug/status/502` | 502 + `{status,code,message}` | 502, body matches (also verified manually — MN-09) | Pass |
| 504 | GET `/api/_debug/status/504` | 504 + `{status,code,message}` | 504, body matches | Pass |
| 505 | GET `/api/_debug/status/505` | 505 + `{status,code,message}` | 505, body matches (also verified manually — MN-10) | Pass |
| 506 | GET `/api/_debug/status/506` | 506 + `{status,code,message}` | 506, body matches | Pass |
| 507 | GET `/api/_debug/status/507` | 507 + `{status,code,message}` | 507, body matches | Pass |
| 508 | GET `/api/_debug/status/508` | 508 + `{status,code,message}` | 508, body matches | Pass |
| 510 | GET `/api/_debug/status/510` | 510 + `{status,code,message}` | 510, body matches | Pass |
| 511 | GET `/api/_debug/status/511` | 511 + `{status,code,message}` | 511, body matches | Pass |
| 500 (HTML variant) | GET `/api/_debug/status/500` (`Accept: text/html`) | 500, `content-type: text/html`, page contains `Internal Server Error` | 500, `text/html`, contains `Internal Server Error` | Pass |

---

## 5. Notes and Honest Caveats

1. **505 raw-socket test is N/A, not a pass.** Sending `GET / HTTP/2.0` over a raw socket yields **404** on Node v24.21.0: Node accepts the `HTTP/2.0` token on an HTTP/1 connection and Express answers 404 for the unmatched route. The test only asserts that *some* HTTP response exists, records expected 505 vs actual 404 as `N/A`, and does not count it as pass or fail (suite still reports 24/24 pass). 505 itself is implemented and verified through the simulation endpoint (suite row + MN-10). Honest limitation: **505 cannot be produced organically on this platform.**

2. **407 was verified with `node:http`, not `fetch`.** The `fetch`/undici client rejects `407 Proxy Authentication Required` (a proxy-challenge response) *before* the body can be read unless a `ProxyAgent` is configured. The test therefore issues the 407 simulation through Node's `http.request`, which reads status and body normally. The server behavior is unchanged; only the client used for verification differs.

3. **429 test isolates limiter buckets with `X-Forwarded-For`.** The repeated-failed-logins loop sends `X-Forwarded-For: 10.9.9.9` so the limiter counts a separate IP bucket; this keeps the `127.0.0.1` bucket fresh for the later regression checks (health/login/schedules/packages). This is **documented behavior**: the app sets `trust proxy = 1`, so `express-rate-limit` honors `X-Forwarded-For`. It also mirrors real deployments behind a reverse proxy. The login limiter counts only **failed** attempts (`skipSuccessfulRequests`), and the 429 response must carry `Retry-After` (asserted).

4. **Pre-existing lint error not caused by this work.** A full `npm run lint` in `frontend-react` reports one error in the untouched `src/pages/Services.jsx` line 47 (`react-hooks/set-state-in-effect`). It was present before this work began. The lint check in this report (FW-07) runs `npx eslint` over all **new/modified** files only and exits 0.

5. **No automated browser test for the React 401/403/500 pages.** Browser automation was not available. Those three full-screen pages are code-verified, build-verified (FW-06) and lint-verified (FW-07), but were **not** exercised in an automated browser session — screenshots must be captured manually by the student (see `HTTP_ERROR_CODES_DOCUMENTATION.md`, Section 11). By contrast, the **404 page was verified end-to-end with a real HTTP status** through the Vite dev plugin (FW-03).

6. **Simulated ≠ organic.** Section 4 codes flow through the same central handler but are not produced by any business path in the application. Codes 402, 407, 421, 502, 504 and 511 additionally depend on infrastructure (payment gateway, proxy, captive portal) that does not exist in this deployment; 418 is an informational code (RFC 2324).

7. **Database outage was simulated, not caused.** The 503 tests spawn a second instance with `DB_PORT=5999` (a port nothing listens on), producing genuine `ECONNREFUSED` connection errors — PostgreSQL itself was running normally for the other tests. This exercises the real connection-error path (`503` + `Retry-After: 30`) without stopping the database.

8. **Suite scope.** The suite spawns real servers, creates a throwaway admin account, uploads a real 1×1 PNG (for 416) and deletes all fixtures afterwards; a failed assertion anywhere fails the run. Tests use only Node built-ins and dependencies already present in `package.json` — no test framework was added.

---

## 6. Summary

| Scope | Result |
|---|---|
| Automated suite (`npm test`) | 24 / 24 pass, 0 fail (505 row recorded N/A, not counted) |
| Organically tested status codes | 400, 401, 403, 404, 405, 406, 408, 409, 411, 413, 414, 415, 416, 417, 422, 429, 431, 500, 503 |
| Simulated status codes (all exact) | 402, 407, 410, 412, 418, 421, 423, 424, 425, 426, 428, 431, 451, 501, 502, 504, 505, 506, 507, 508, 510, 511 + 500-HTML |
| Manual backend smoke checks | 12 / 12 pass |
| Frontend Vite checks | 5 / 5 pass (incl. real 404 status for unknown path) |
| Frontend build / lint | both exit 0 |
| Known honest gaps | 505 not organically producible on Node v24; no automated browser test for React 401/403/500 pages; production SPA fallback returns 200; one pre-existing lint error in untouched `Services.jsx` |
