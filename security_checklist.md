# Security checklist (attach to your submission)

## Input

- [x] Same rules in the browser and on the server (shared file: `shared/validate-application.js` synced to `public/validate-application.js`).
- [x] The server checks everything again; the browser checks are only for speed.
- [x] Only http and https links accepted (`isSafeUrl` checks `url.protocol`).
- [x] Body size limited (`express.json({ limit: '20kb' })`).

## Database

- [x] Every query uses `?` placeholders (`src/app.js`, `src/applications.js`, `src/db.js`).
- [x] `UNIQUE (internship_id, applicant_email)` with `COLLATE NOCASE` stops duplicate applications, even with different capital letters.

## Abuse

- [x] Rate limit on the application endpoint (`429 RATE_LIMITED` + `Retry-After` header).
- [x] `trust proxy` set to `1` (`app.set('trust proxy', 1)`).

## Headers

- [x] `Content-Security-Policy` with `default-src 'self'` and `frame-ancestors 'none'`.
- [x] `X-Content-Type-Options: nosniff`; `Referrer-Policy: no-referrer`; `X-Frame-Options: DENY`; `Permissions-Policy`; `x-powered-by` disabled.

## Output and logs

- [x] Cards and messages use `textContent`.
- [x] Logs hold ids and status codes, never names, emails, links, messages, passwords or tokens.
- [x] Error answers never include stack traces.

## Secrets

- [x] `.env` is in `.gitignore`; `.env.example` has names only.
- [x] No keys in the front-end code.
