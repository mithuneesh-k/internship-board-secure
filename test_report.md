# Test report: secure integration

## Automated tests
```
1..22
# tests 22
# suites 0
# pass 22
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1633.3291
```

## Covered cases (automated via `node --test`)
- **API & validation (`test/api.test.js`, 13 tests):** List envelope & pagination, ordering, domain/mode/keyword filtering, bad pagination 400s, detail & 404, create 201 + `Location`, field-level 400s, missing/unknown fields, duplicate id 409, partial `PATCH`, delete 204/404, malformed JSON & unknown route envelopes.
- **Security & integration (`test/security.test.js`, 9 tests):** Shared client/server validation & safe URL checks, security headers (`CSP`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, no `X-Powered-By`), application submission (`201`), bad application field errors (`400`), case-insensitive duplicate & closed-internship `409`s, `404` on unknown internship, per-IP rate limit (`429` + `Retry-After`), SQL injection resistance in search, PII-free server logs, and `fetchJson` retry behaviour (retries 5xx/network errors, never 4xx).
