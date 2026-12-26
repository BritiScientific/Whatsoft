import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { z } from 'zod';
import { query, one, uploadDir } from './db.js';
import { allow, audit, hashPassword, passwordProblem } from './auth.js';

export const admin = Router();
admin.use(allow('admin'));

const block = z.record(z.string(), z.any());
const pageSchema = z.object({
  type: z.enum(['page', 'product', 'service', 'project', 'training', 'post']),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase letters, numbers and dashes').max(80),
  title: z.string().trim().min(1).max(200),
  summary: z.string().max(600),
  cover: z.string().max(600),
  blocks: z.array(block).max(40),
  meta_title: z.string().max(120),
  meta_description: z.string().max(320),
  published: z.boolean(),
  sort: z.coerce.number().int().min(0).max(9999),
});
const cols = Object.keys(pageSchema.shape);
const values = (p) => cols.map((c) => (c === 'blocks' ? JSON.stringify(p[c]) : p[c]));

admin.get('/pages', async (req, res) => res.json(await query('SELECT * FROM pages ORDER BY type, sort, id')));
admin.post('/pages', async (req, res) => {
  const p = pageSchema.parse(req.body);
  const row = await one(`INSERT INTO pages (${cols}) VALUES (${cols.map((_, i) => `$${i + 1}`)}) RETURNING id`, values(p));
  await audit(req.user.id, 'page.create', p.slug);
  res.status(201).json(row);
});
admin.put('/pages/:id', async (req, res) => {
  const p = pageSchema.parse(req.body);
  const row = await one(`UPDATE pages SET ${cols.map((c, i) => `${c}=$${i + 1}`)}, updated_at=now() WHERE id=$${cols.length + 1} RETURNING id`, [...values(p), Number(req.params.id) || 0]);
  if (!row) return res.status(404).json({ error: 'Page not found.' });
  await audit(req.user.id, 'page.update', p.slug);
  res.json(row);
});
admin.delete('/pages/:id', async (req, res) => {
  await query('DELETE FROM pages WHERE id=$1', [Number(req.params.id) || 0]);
  await audit(req.user.id, 'page.delete', req.params.id);
  res.json({ ok: true });
});

admin.put('/settings/:key', async (req, res) => {
  const key = z.enum(['site', 'home']).parse(req.params.key);
  const value = z.record(z.string(), z.any()).parse(req.body);
  await query('INSERT INTO settings VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=excluded.value', [key, JSON.stringify(value)]);
  await audit(req.user.id, 'settings.update', key);
  res.json({ ok: true });
});

// Accept files by their actual content, not the name the browser sends. SVG is refused (can carry script).
const sniff = (b) => {
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.toString('latin1', 0, 4) === 'GIF8') return 'gif';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (b.toString('latin1', 4, 8) === 'ftyp') return 'mp4';
  return null;
};
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024, files: 1 } });
admin.get('/media', async (req, res) => {
  const names = await fs.readdir(uploadDir);
  res.json(names.sort().reverse().map((n) => ({ url: `/uploads/${n}`, name: n })));
});
admin.post('/media', upload.single('file'), async (req, res) => {
  const ext = req.file && sniff(req.file.buffer);
  if (!ext) return res.status(400).json({ error: 'Upload a PNG, JPG, GIF, WEBP or MP4 file (max 20 MB).' });
  const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(uploadDir, name), req.file.buffer);
  await audit(req.user.id, 'media.upload', name);
  res.status(201).json({ url: `/uploads/${name}`, name });
});
admin.delete('/media/:name', async (req, res) => {
  await fs.rm(path.join(uploadDir, path.basename(req.params.name)), { force: true });
  res.json({ ok: true });
});

const userSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200).transform((e) => e.toLowerCase()),
  role: z.enum(['admin', 'hr', 'manager', 'sales', 'employee']),
  employee_id: z.preprocess((v) => v || null, z.coerce.number().int().positive().nullable()),
  active: z.boolean(),
  password: z.string().optional(),
});
admin.get('/users', async (req, res) => res.json(await query('SELECT id,name,email,role,employee_id,active FROM users ORDER BY id')));
admin.post('/users', async (req, res) => {
  const u = userSchema.parse(req.body);
  const problem = passwordProblem(u.password);
  if (problem) return res.status(400).json({ error: problem });
  await query('INSERT INTO users (name,email,role,employee_id,active,password_hash) VALUES ($1,$2,$3,$4,$5,$6)',
    [u.name, u.email, u.role, u.employee_id, u.active, await hashPassword(u.password)]);
  await audit(req.user.id, 'user.create', u.email);
  res.status(201).json({ ok: true });
});
admin.put('/users/:id', async (req, res) => {
  const id = Number(req.params.id) || 0;
  const u = userSchema.parse(req.body);
  if (id === req.user.id && (u.role !== 'admin' || !u.active)) return res.status(400).json({ error: 'You cannot remove your own admin access.' });
  const problem = u.password ? passwordProblem(u.password) : null;
  if (problem) return res.status(400).json({ error: problem });
  await query('UPDATE users SET name=$1,email=$2,role=$3,employee_id=$4,active=$5 WHERE id=$6', [u.name, u.email, u.role, u.employee_id, u.active, id]);
  if (u.password) await query('UPDATE users SET password_hash=$1 WHERE id=$2', [await hashPassword(u.password), id]);
  if (id !== req.user.id) await query('DELETE FROM sessions WHERE user_id=$1', [id]);
  await audit(req.user.id, 'user.update', u.email);
  res.json({ ok: true });
});
admin.get('/audit', async (req, res) => res.json(await query(
  'SELECT a.id, a.at, a.action, a.detail, u.email FROM audit_log a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT 200')));
