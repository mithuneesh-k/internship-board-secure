# Integration steps (Task 3)

Copy these folders into your Task 2 project: `shared/`, `public/`, `src/security.js`, `src/app-helpers.js`,
`src/applications.js`, `test/security.test.js`. Keep your Task 2 tests.

## 1. createApp takes options
```js
// src/app.js
const path = require('node:path');
const { securityHeaders } = require('./security');
const { applicationsRouter } = require('./applications');

function createApp(db, options = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);              // only if you deploy behind one proxy (Render, Railway, Fly). Read the note below.
  app.use(securityHeaders());             // first, so every answer gets the headers
  app.use(express.json({ limit: '20kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use(applicationsRouter(db, { limit: options.applyLimit }));
  // ... your Task 2 routes, then the 404 and error handlers (they stay last)
}
```
`trust proxy`: behind a proxy every request seems to come from the proxy, so one person could use up everyone's
rate limit. Setting it to the number of proxies makes `req.ip` the real client. Never set it to `true` blindly.

## 2. Serve the browser helpers
`public/validate-application.js` must be the same file as `shared/validate-application.js`. Either copy it
(and say so in your README), or serve it: `app.get('/validate-application.js', (req, res) => res.sendFile(...))`.

## 3. Check the SQL
Search your code for `${` inside SQL strings. Every value must go through `?`.

## 4. Run everything
```
npm test
```
Paste the summary into `test_report.md`.
