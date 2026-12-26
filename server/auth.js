import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { query, one } from './db.js';

export const COOKIE = 'ws_session';
const HOURS = 8;
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
export const hashPassword = (p) => bcrypt.hash(p, 12);
const DUMMY = bcrypt.hashSync('not-a-real-password', 12);

export const passwordProblem = (p) =>
  typeof p !== 'string' || p.length < 10 || p.length > 72 || !/[a-z]/i.test(p) || !/\d/.test(p)
    ? 'Password needs 10-72 characters with letters and numbers.' : null;

// In-memory limiter: fine for one server process. Use Redis if you run several.
const hits = new Map();
export function limit(key, max, minutes) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
  let h = hits.get(key);
  if (!h || h.until < now) hits.set(key, (h = { n: 0, until: now + minutes * 60000 }));
  return ++h.n <= max;
}

export async function login(req, res) {
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 200);
  const password = String(req.body?.password || '').slice(0, 72);
  if (!limit(`login:${req.ip}`, 20, 15) || !limit(`login:${email}`, 8, 15))
    return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  const user = await one('SELECT * FROM users WHERE email=$1', [email]);
  const ok = await bcrypt.compare(password, user?.password_hash || DUMMY);
  if (!ok || !user?.active) return res.status(401).json({ error: 'Email or password is incorrect.' });
  const token = crypto.randomBytes(32).toString('base64url');
  await query('DELETE FROM sessions WHERE expires_at < now()');
  await query(`INSERT INTO sessions VALUES ($1,$2, now() + interval '${HOURS} hours')`, [sha(token), user.id]);
  await audit(user.id, 'login');
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: req.secure, maxAge: HOURS * 3600000 });
  res.json({ user: publicUser(user) });
}

export async function logout(req, res) {
  if (req.cookies[COOKIE]) await query('DELETE FROM sessions WHERE token_hash=$1', [sha(req.cookies[COOKIE])]);
  res.clearCookie(COOKIE).json({ ok: true });
}

export const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, employee_id: u.employee_id });

export async function requireUser(req, res, next) {
  const token = req.cookies[COOKIE];
  const user = token && (await one(
    `SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id
     WHERE s.token_hash=$1 AND s.expires_at > now() AND u.active`, [sha(token)]));
  if (!user) return res.status(401).json({ error: 'Please sign in.' });
  req.user = user;
  next();
}

export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'You do not have access to this.' });

export const audit = (userId, action, detail = '') =>
  query('INSERT INTO audit_log (user_id, action, detail) VALUES ($1,$2,$3)', [userId, action, detail]);
