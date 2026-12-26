import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query, one, root, uploadDir } from './db.js';
import { migrate } from './seed.js';
import { login, logout, requireUser, publicUser, limit, hashPassword, passwordProblem, audit } from './auth.js';
import { portal } from './portal.js';
import { admin } from './admin.js';
import { resolve, render, robots, sitemap } from './seo.js';

const prod = process.argv.includes('--prod');
await migrate();

const app = express();
if (process.env.TRUST_PROXY) app.set('trust proxy', 1); // set behind nginx etc. so cookies are marked Secure
app.use(helmet({
  contentSecurityPolicy: prod ? { directives: {
    'img-src': ["'self'", 'data:', 'https:'], 'media-src': ["'self'", 'https:'],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'], 'font-src': ["'self'", 'https://fonts.gstatic.com'],
    'upgrade-insecure-requests': null,
  } } : false,
}));
app.use('/uploads', express.static(uploadDir));
app.use('/api', express.json({ limit: '300kb' }), cookieParser(), (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  // Cross-site forms cannot set custom headers, which blocks CSRF alongside the SameSite cookie.
  if (req.method !== 'GET' && req.get('X-Requested-With') !== 'whatsoft') return res.status(403).json({ error: 'Request blocked.' });
  req.body ??= {};
  next();
});

app.get('/api/site', async (req, res) => {
  const settings = Object.fromEntries((await query("SELECT key, value FROM settings WHERE key IN ('site','home')")).map((r) => [r.key, r.value]));
  const pages = await query('SELECT type, slug, title, summary, cover FROM pages WHERE published ORDER BY sort, id');
  res.json({ ...settings, pages });
});
app.get('/api/pages/:slug', async (req, res) => {
  const page = await one('SELECT * FROM pages WHERE slug=$1 AND published', [req.params.slug]);
  return page ? res.json(page) : res.status(404).json({ error: 'Page not found.' });
});
const inquiry = z.object({
  name: z.string().trim().min(2).max(100), email: z.email().max(200), phone: z.string().max(30).default(''),
  service: z.string().max(100).default(''), message: z.string().trim().min(5).max(3000), website: z.string().max(0).default(''),
});
app.post('/api/inquiry', async (req, res) => {
  if (!limit(`inq:${req.ip}`, 5, 15)) return res.status(429).json({ error: 'Too many messages. Please try later.' });
  const q = inquiry.parse(req.body);
  await query("INSERT INTO leads (name,email,phone,service,notes,source) VALUES ($1,$2,$3,$4,$5,'Website')", [q.name, q.email, q.phone, q.service, q.message]);
  res.status(201).json({ ok: true });
});

app.post('/api/auth/login', login);
app.post('/api/auth/logout', logout);
app.get('/api/auth/me', requireUser, (req, res) => res.json({ user: publicUser(req.user) }));
app.post('/api/auth/password', requireUser, async (req, res) => {
  if (!limit(`pw:${req.user.id}`, 8, 15)) return res.status(429).json({ error: 'Too many attempts.' });
  if (!(await bcrypt.compare(String(req.body.current || ''), req.user.password_hash))) return res.status(400).json({ error: 'Current password is wrong.' });
  const problem = passwordProblem(req.body.next);
  if (problem) return res.status(400).json({ error: problem });
  await query('UPDATE users SET password_hash=$1 WHERE id=$2', [await hashPassword(req.body.next), req.user.id]);
  await query('DELETE FROM sessions WHERE user_id=$1', [req.user.id]);
  await audit(req.user.id, 'password.change');
  res.json({ ok: true });
});
app.use('/api/portal', requireUser, portal);
app.use('/api/admin', requireUser, admin);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// SEO: addresses come from SITE_URL, or from whichever domain serves the request.
const base = (req) => (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
const published = () => query('SELECT type, slug, title, summary, cover, blocks, meta_title, meta_description, updated_at FROM pages WHERE published ORDER BY sort, id');
app.get('/robots.txt', (req, res) => res.type('text').send(robots(base(req))));
app.get('/sitemap.xml', async (req, res) => res.type('xml').send(sitemap(base(req), await published())));

let vite;
if (prod) app.use(express.static(path.join(root, 'dist'), { index: false }));
else {
  vite = await (await import('vite')).createServer({ root, appType: 'custom', server: { middlewareMode: true } });
  app.use(vite.middlewares);
}
app.get('/{*any}', async (req, res) => {
  const settings = Object.fromEntries((await query('SELECT key, value FROM settings')).map((r) => [r.key, r.value]));
  const found = resolve(req.path, await published(), settings.site, settings.home);
  if (found.redirect) return res.redirect(301, found.redirect);
  let html = await fs.readFile(path.join(root, prod ? 'dist/index.html' : 'index.html'), 'utf8');
  if (vite) html = await vite.transformIndexHtml(req.originalUrl, html);
  res.status(found.status || 200).type('html').send(render(html, found, base(req), settings));
});

app.use((err, req, res, next) => {
  if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
  if (err.code === '23505') return res.status(409).json({ error: 'That value already exists.' });
  if (err.code === '23503' || err.code === '23514' || err.code === '23502') return res.status(400).json({ error: 'The data does not satisfy a required rule (check dates and linked records).' });
  if (err.status < 500 || err.name === 'MulterError') return res.status(err.status || 400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`Whatsoft platform on http://localhost:${port}`));
