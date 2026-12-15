/* fetchJson with retry, for the browser (window.Net) and Node tests.
   Retry only when it may help: network errors and 5xx answers. Never retry 4xx (the request itself is wrong). */
(function (root) {
  'use strict';

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /**
   * options: { retries = 2, delayMs = 400, fetchImpl = fetch, init = {} }
   * Waits delayMs, then delayMs * 2, ... between tries.
   * Resolves with { status, body } for any 2xx-4xx answer (body = parsed JSON or null).
   * Rejects with an Error after the last failed try (5xx or network error).
   */
  async function fetchJson(url, options = {}) {
    const { retries = 2, delayMs = 400, fetchImpl = fetch, init = {} } = options;
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const res = await fetchImpl(url, init);
        if (res.status >= 500) {
          lastError = new Error(`HTTP ${res.status}`);
          if (attempt < retries) {
            await sleep(delayMs * (2 ** attempt));
            continue;
          }
          throw lastError;
        }
        let body = null;
        try {
          body = await res.json();
        } catch {
          body = null;
        }
        return { status: res.status, body };
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await sleep(delayMs * (2 ** attempt));
          continue;
        }
        throw lastError;
      }
    }
    throw lastError;
  }

  const api = { fetchJson, sleep };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Net = api;
})(this);
