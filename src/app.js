'use strict';
const path = require('node:path');
const express = require('express');
const { validateInternship } = require('./validate');
const { toRow, COLUMNS } = require('./db');
const { ok, fail } = require('./app-helpers');
const { securityHeaders } = require('./security');
const { applicationsRouter } = require('./applications');

const PAGE_SIZE_DEFAULT = 10;
const PAGE_SIZE_MAX = 50;

/** Database row -> API object (skills back to an array, 0/1 back to true/false). */
function toApi(row) {
  return { ...row, skills: JSON.parse(row.skills), applications_open: row.applications_open === 1 };
}

function createApp(db, options = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeaders());
  app.use(express.json({ limit: '20kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use(applicationsRouter(db, { limit: options.applyLimit }));

  app.get('/api/health', (req, res) => ok(res, { uptime_s: Math.round(process.uptime()) }));

  // GET /api/internships?q=&domain=&mode=&page=1&pageSize=10
  app.get('/api/internships', (req, res) => {
    const rawPage = req.query.page === undefined ? '1' : String(req.query.page);
    const rawPageSize = req.query.pageSize === undefined ? String(PAGE_SIZE_DEFAULT) : String(req.query.pageSize);
    const pageErrors = [];

    if (!/^\d+$/.test(rawPage) || Number(rawPage) < 1) {
      pageErrors.push({ field: 'page', message: 'Whole number >= 1' });
    }
    if (!/^\d+$/.test(rawPageSize) || Number(rawPageSize) < 1 || Number(rawPageSize) > PAGE_SIZE_MAX) {
      pageErrors.push({ field: 'pageSize', message: `Whole number from 1 to ${PAGE_SIZE_MAX}` });
    }
    if (pageErrors.length) {
      return fail(res, 400, 'VALIDATION_ERROR', 'Invalid pagination parameters', pageErrors);
    }

    const page = Number(rawPage);
    const pageSize = Number(rawPageSize);
    const where = [];
    const params = [];

    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q) {
      where.push('(LOWER(title) LIKE ? OR LOWER(skills) LIKE ?)');
      const like = `%${q.toLowerCase()}%`;
      params.push(like, like);
    }
    if (typeof req.query.domain === 'string' && req.query.domain) {
      where.push('domain = ?');
      params.push(req.query.domain);
    }
    if (typeof req.query.mode === 'string' && req.query.mode) {
      where.push('mode = ?');
      params.push(req.query.mode);
    }

    const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) AS n FROM internships${whereSql}`).get(...params).n;
    const rows = db
      .prepare(`SELECT * FROM internships${whereSql} ORDER BY id LIMIT ? OFFSET ?`)
      .all(...params, pageSize, (page - 1) * pageSize);

    return ok(res, rows.map(toApi), {
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  });

  app.get('/api/internships/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
    if (!row) return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    return ok(res, toApi(row));
  });

  app.post('/api/internships', (req, res) => {
    const errors = validateInternship(req.body);
    if (errors.length) {
      return fail(res, 400, 'VALIDATION_ERROR', 'Some fields are not valid', errors);
    }
    const existing = db.prepare('SELECT id FROM internships WHERE id = ?').get(req.body.id);
    if (existing) {
      return fail(res, 409, 'CONFLICT', 'Internship id already exists');
    }
    const placeholders = COLUMNS.map(() => '?').join(', ');
    db.prepare(`INSERT INTO internships (${COLUMNS.join(', ')}) VALUES (${placeholders})`).run(...toRow(req.body));
    const newRow = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.body.id);
    res.location(`/api/internships/${req.body.id}`);
    return ok(res, toApi(newRow), {}, 201);
  });

  app.patch('/api/internships/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
    if (!existing) return fail(res, 404, 'NOT_FOUND', 'Internship not found');

    const errors = validateInternship(req.body, { partial: true });
    if (errors.length) {
      return fail(res, 400, 'VALIDATION_ERROR', 'Some fields are not valid', errors);
    }

    const merged = { ...toApi(existing), ...req.body, id: existing.id };
    const updatable = COLUMNS.filter((c) => c !== 'id');
    const setSql = updatable.map((c) => `${c} = ?`).join(', ');
    const rowValues = toRow(merged).slice(1);
    db.prepare(`UPDATE internships SET ${setSql} WHERE id = ?`).run(...rowValues, existing.id);

    const updated = db.prepare('SELECT * FROM internships WHERE id = ?').get(existing.id);
    return ok(res, toApi(updated));
  });

  app.delete('/api/internships/:id', (req, res) => {
    const result = db.prepare('DELETE FROM internships WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    return res.status(204).end();
  });

  // Unknown routes and unexpected errors keep the same JSON shape.
  app.use((req, res) => fail(res, 404, 'NOT_FOUND', 'No such route'));
  app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    if (err.type === 'entity.parse.failed') return fail(res, 400, 'BAD_JSON', 'The request body is not valid JSON');
    if (err.type === 'entity.too.large') return fail(res, 413, 'TOO_LARGE', 'The request body is too large');
    console.error('Unexpected error:', err.message);
    return fail(res, 500, 'SERVER_ERROR', 'Something went wrong');
  });
  return app;
}

module.exports = { createApp, ok, fail, toApi, PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX, COLUMNS, toRow };
