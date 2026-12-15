# Internship Board — Secure Full-Stack Integration

Full-stack internship board connecting the accessible frontend (`public/`) to the Node.js + Express + SQLite REST API (`src/`), with shared client/server application validation, security headers, rate limiting, and parameterized SQL queries.

## Run locally
Requires Node.js 22.13 or newer (`node --version`).

```bash
npm install
npm run seed
npm start            # http://localhost:4000
```

## Tests
```bash
npm test
```
Latest run: `tests 22, pass 22, fail 0`. See [test_report.md](test_report.md) and [security_checklist.md](security_checklist.md).

## Key security controls
- **Shared validation:** `shared/validate-application.js` is synced to `public/validate-application.js` so client and server enforce identical rules (including `http:`/`https:` URL checks).
- **Security headers & body limit:** `src/security.js` sets `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, and `Permissions-Policy`; `x-powered-by` is disabled and JSON bodies are capped at `20kb`.
- **Rate limiting:** `POST /api/internships/:id/applications` is rate-limited per IP (`429 RATE_LIMITED` + `Retry-After`).
- **Parameterized SQL & PII-free logs:** All queries use `?` placeholders; application logs record only `internship` and `id`.
