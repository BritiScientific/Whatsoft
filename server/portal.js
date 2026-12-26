import { Router } from 'express';
import { query, one, today } from './db.js';
import { resources } from './resources.js';
import { parseRecord } from './validate.js';
import { allow, audit } from './auth.js';

export const portal = Router();
const bad = (res, error, code = 400) => res.status(code).json({ error });

const visibleFields = (r, role) => r.fields.filter((f) => !f.private?.includes(role));
const isOwn = (r, role) => r.own?.includes(role);

portal.get('/meta', async (req, res) => {
  const { role, employee_id } = req.user;
  const modules = {};
  for (const [key, r] of Object.entries(resources)) {
    if (!r.read.includes(role)) continue;
    modules[key] = {
      label: r.label, group: r.group, fields: visibleFields(r, role), extra: r.extra || [],
      canWrite: r.write.includes(role), selfCreate: !!r.selfCreate && !!employee_id,
    };
  }
  const own = role === 'employee' || role === 'sales';
  res.json({
    modules,
    refs: {
      employees: await query(`SELECT id, name AS label FROM employees ${own ? 'WHERE id=$1' : ''} ORDER BY name`, own ? [employee_id || 0] : []),
      projects: await query('SELECT id, name AS label FROM projects ORDER BY name'),
      jobs: resources.candidates.read.includes(role) ? await query('SELECT id, title AS label FROM jobs ORDER BY title') : [],
    },
  });
});

portal.get('/dashboard', async (req, res) => {
  const { role, employee_id } = req.user;
  const d = today();
  const cards = [];
  const add = async (label, sql, params = [], money = false) =>
    cards.push({ label, money, value: Number((await one(sql, params)).n) });
  let pipeline = [], projects = [];
  if (['admin', 'hr', 'manager'].includes(role)) {
    await add('Active employees', "SELECT count(*) n FROM employees WHERE status<>'Exited'");
    await add('Present today', "SELECT count(*) n FROM attendance WHERE day=$1 AND status<>'Absent'", [d]);
    await add('Pending leaves', "SELECT count(*) n FROM leaves WHERE status='Pending'");
    await add('Pending expenses', "SELECT count(*) n FROM expenses WHERE status='Pending'");
    await add('Pending timesheets', "SELECT count(*) n FROM timesheets WHERE status='Pending'");
    await add('Open roles', "SELECT count(*) n FROM jobs WHERE status='Open'");
  }
  if (['admin', 'manager', 'sales'].includes(role)) {
    await add('Open leads', "SELECT count(*) n FROM leads WHERE stage NOT IN ('Won','Lost')");
    await add('Pipeline value', "SELECT coalesce(sum(value),0) n FROM leads WHERE stage NOT IN ('Won','Lost')", [], true);
    await add('Won revenue', "SELECT coalesce(sum(value),0) n FROM leads WHERE stage='Won'", [], true);
    await add('Running campaigns', "SELECT count(*) n FROM campaigns WHERE status='Running'");
    pipeline = await query('SELECT stage AS label, count(*)::int AS value FROM leads GROUP BY stage');
  }
  if (employee_id) {
    await add('My open tasks', "SELECT count(*) n FROM tasks WHERE employee_id=$1 AND status<>'Done'", [employee_id]);
    await add('My approved leaves', "SELECT count(*) n FROM leaves WHERE employee_id=$1 AND status='Approved'", [employee_id]);
  }
  projects = await query("SELECT name, progress, status FROM projects WHERE status<>'Delivered' ORDER BY due_date NULLS LAST LIMIT 6");
  const holidays = await query('SELECT day, name FROM holidays WHERE day >= $1 ORDER BY day LIMIT 4', [d]);
  const mine = employee_id ? await one('SELECT check_in, check_out FROM attendance WHERE employee_id=$1 AND day=$2', [employee_id, d]) : null;
  res.json({ cards, pipeline, projects, holidays, attendance: mine || null, canCheckIn: !!employee_id });
});

portal.post('/attendance/check-in', async (req, res) => {
  if (!req.user.employee_id) return bad(res, 'Your login is not linked to an employee.');
  const row = await one(
    `INSERT INTO attendance (employee_id, day, check_in) VALUES ($1,$2,now())
     ON CONFLICT (employee_id, day) DO UPDATE SET check_in = coalesce(attendance.check_in, now()) RETURNING *`,
    [req.user.employee_id, today()]);
  res.json(row);
});

portal.post('/attendance/check-out', async (req, res) => {
  const row = await one(
    'UPDATE attendance SET check_out=now() WHERE employee_id=$1 AND day=$2 AND check_in IS NOT NULL RETURNING *',
    [req.user.employee_id || 0, today()]);
  return row ? res.json(row) : bad(res, 'Check in first.');
});

// Simplified payroll: basic = 50% of salary, PF = 12% of basic, PT = 200. Not a statutory engine.
portal.post('/payroll/run', allow('admin', 'hr'), async (req, res) => {
  const month = String(req.body.month || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return bad(res, 'Pick a month.');
  const rows = await query(
    `INSERT INTO payslips (employee_id, month, gross, deductions, net)
     SELECT id, $1, monthly_salary, d, monthly_salary - d FROM (
       SELECT id, monthly_salary, least(monthly_salary, round(monthly_salary*0.06,2) + 200) AS d
       FROM employees WHERE status<>'Exited' AND monthly_salary > 0) e
     ON CONFLICT (employee_id, month) DO NOTHING RETURNING id`, [month]);
  await audit(req.user.id, 'payroll.run', `${month}: ${rows.length}`);
  res.json({ created: rows.length });
});

function load(req, res, next) {
  const r = Object.hasOwn(resources, req.params.res) && resources[req.params.res];
  if (!r) return bad(res, 'Unknown module.', 404);
  if (!r.read.includes(req.user.role)) return bad(res, 'You do not have access to this.', 403);
  req.r = r;
  req.table = req.params.res; // safe: it is a key of `resources`
  next();
}

portal.get('/data/:res', load, async (req, res) => {
  const { r, table, user } = req;
  const cols = ['id', ...visibleFields(r, user.role).map((f) => f.name), ...(r.extra || [])];
  const where = isOwn(r, user.role) ? 'WHERE employee_id=$1' : '';
  res.json(await query(`SELECT ${cols.join(',')} FROM ${table} ${where} ORDER BY id DESC LIMIT 500`, where ? [user.employee_id || 0] : []));
});

portal.post('/data/:res', load, async (req, res) => {
  const { r, table, user } = req;
  const writer = r.write.includes(user.role);
  const self = r.selfCreate && user.employee_id && (!writer || Number(req.body.employee_id) === user.employee_id);
  if (!writer && !self) return bad(res, 'You cannot add records here.', 403);
  // Self-service requests are always for yourself and always start as Pending.
  const body = self ? { ...req.body, employee_id: user.employee_id, status: 'Pending' } : req.body;
  const data = parseRecord(r.fields, body);
  if (!self && r.noSelfEdit && user.role !== 'admin' && data.employee_id === user.employee_id) return bad(res, 'Someone else must record this for you.', 403);
  const keys = Object.keys(data);
  const row = await one(`INSERT INTO ${table} (${keys}) VALUES (${keys.map((_, i) => `$${i + 1}`)}) RETURNING id`, Object.values(data));
  await audit(user.id, `${table}.create`, String(row.id));
  res.status(201).json(row);
});

portal.put('/data/:res/:id', load, async (req, res) => {
  const { r, table, user } = req;
  if (!r.write.includes(user.role)) return bad(res, 'You cannot edit records here.', 403);
  const id = Number(req.params.id) || 0;
  // Nobody but an administrator may change or approve their own request or review, or move one onto themselves.
  if (r.noSelfEdit && user.role !== 'admin' && user.employee_id) {
    const row = await one(`SELECT employee_id FROM ${table} WHERE id=$1`, [id]);
    if (row?.employee_id === user.employee_id || Number(req.body.employee_id) === user.employee_id) return bad(res, 'Someone else must approve or change your own record.', 403);
  }
  const data = parseRecord(visibleFields(r, user.role), req.body, { partial: true });
  const keys = Object.keys(data);
  if (!keys.length) return bad(res, 'Nothing to change.');
  const row = await one(`UPDATE ${table} SET ${keys.map((k, i) => `${k}=$${i + 1}`)} WHERE id=$${keys.length + 1} RETURNING id`, [...Object.values(data), id]);
  if (!row) return bad(res, 'Record not found.', 404);
  await audit(user.id, `${table}.update`, String(id));
  res.json(row);
});

portal.delete('/data/:res/:id', load, async (req, res) => {
  const { r, table, user } = req;
  if (!r.write.includes(user.role)) return bad(res, 'You cannot delete records here.', 403);
  await query(`DELETE FROM ${table} WHERE id=$1`, [Number(req.params.id) || 0]);
  await audit(user.id, `${table}.delete`, req.params.id);
  res.json({ ok: true });
});
