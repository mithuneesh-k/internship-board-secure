/* Application form rules, shared by the browser (window.ApplyRules) and the server (require).
   One set of rules means the client and the server can never disagree. */
(function (root) {
  'use strict';

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /** Only http and https links are allowed. javascript:, data: and others are refused. */
  function isSafeUrl(text) {
    if (typeof text !== 'string') return false;
    try {
      const url = new URL(text);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  /**
   * input = { name, email, portfolio_url, message }
   * returns { ok: boolean, errors: { field: message }, clean: { trimmed values } }
   * Rules: name 2-80 characters after trimming; email must match EMAIL (max 254);
   * portfolio_url optional but must be safe when given; message optional, max 1000 characters.
   */
  function validateApplication(input) {
    const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    const email = typeof raw.email === 'string' ? raw.email.trim() : '';
    const portfolio_url = typeof raw.portfolio_url === 'string' ? raw.portfolio_url.trim() : '';
    const message = typeof raw.message === 'string' ? raw.message.trim() : '';

    const errors = {};
    if (name.length < 2 || name.length > 80) {
      errors.name = 'Name must be 2 to 80 characters';
    }
    if (!EMAIL.test(email) || email.length > 254) {
      errors.email = 'Enter a valid email address (up to 254 characters)';
    }
    if (portfolio_url && !isSafeUrl(portfolio_url)) {
      errors.portfolio_url = 'Portfolio URL must start with http:// or https://';
    }
    if (message.length > 1000) {
      errors.message = 'Message must be 1000 characters or fewer';
    }

    return {
      ok: Object.keys(errors).length === 0,
      errors,
      clean: { name, email, portfolio_url, message },
    };
  }

  const api = { isSafeUrl, validateApplication, EMAIL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ApplyRules = api;
})(this);
