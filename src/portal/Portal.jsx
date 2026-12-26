import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { api, inr } from '../api.js';
import { Media, Pages, Settings } from './Editor.jsx';

const fmtTime = (t) => (t ? new Date(t).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—');
const MONEY = ['monthly_salary', 'gross', 'deductions', 'net', 'value', 'budget', 'spend', 'amount'];
const APPROVALS = ['leaves', 'expenses', 'timesheets'];

function Login({ onLogin }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try { onLogin((await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) })).user); }
    catch (err) { setError(err.message); setBusy(false); }
  }
  return (
    <div className="login">
      <form className="glass form" onSubmit={submit}>
        <h1>Whatsoft Portal</h1>
        <p>HRMS, sales, delivery and website admin.</p>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="error" role="alert">{error}</p>
        <Link to="/">← Back to website</Link>
      </form>
    </div>
  );
}

function Bars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return <div className="bars">{data.map((d) => <div key={d.label}><span>{d.label}</span><i style={{ width: `${(d.value / max) * 100}%` }} /><b>{d.value}</b></div>)}</div>;
}

function Dashboard({ user }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/portal/dashboard').then(setD).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  const punch = (dir) => api(`/portal/attendance/check-${dir}`, { method: 'POST' }).then(load).catch((e) => setError(e.message));
  if (!d) return <p>{error || 'Loading…'}</p>;
  return (
    <>
      <div className="head"><h1>Welcome, {user.name}</h1>
        {d.canCheckIn && <div className="row">
          <span>In {fmtTime(d.attendance?.check_in)} · Out {fmtTime(d.attendance?.check_out)}</span>
          <button className="button" disabled={!!d.attendance?.check_in} onClick={() => punch('in')}>Check in</button>
          <button className="ghost" disabled={!d.attendance?.check_in} onClick={() => punch('out')}>Check out</button>
        </div>}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="cards">{d.cards.map((c) => <div className="panel-card kpi" key={c.label}><span>{c.label}</span><b>{c.money ? inr(c.value) : c.value}</b></div>)}</div>
      <div className="columns">
        {!!d.pipeline.length && <div className="panel-card"><h3>Sales pipeline</h3><Bars data={d.pipeline} /></div>}
        <div className="panel-card"><h3>Project progress</h3>{d.projects.map((p) => <div className="progress" key={p.name}><span>{p.name}<em>{p.status}</em></span><div><i style={{ width: `${p.progress}%` }} /></div></div>)}</div>
        <div className="panel-card"><h3>Upcoming holidays</h3>{d.holidays.map((h) => <p key={h.day + h.name}><b>{h.day}</b> {h.name}</p>)}</div>
      </div>
    </>
  );
}

function Field({ f, value, onChange, refs }) {
  const props = { value: value ?? '', required: f.required, onChange: (e) => onChange(e.target.value) };
  let input;
  if (f.type === 'select') input = <select {...props}><option value="">Choose…</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>;
  else if (f.type === 'ref') input = <select {...props}><option value="">Choose…</option>{refs[f.ref].map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>;
  else if (f.type === 'textarea') input = <textarea rows={3} {...props} />;
  else input = <input type={f.type} min={f.type === 'number' ? 0 : undefined} step={f.type === 'number' ? 'any' : undefined} {...props} />;
  return <label>{f.label}{input}</label>;
}

// One screen for every module; fields and permissions come from the server.
function Module({ meta, reload }) {
  const { key } = useParams();
  const m = meta.modules[key];
  const [rows, setRows] = useState([]);
  const [edit, setEdit] = useState(null);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [slip, setSlip] = useState(null);
  const load = () => api(`/portal/data/${key}`).then(setRows).catch((e) => setMsg(e.message));
  useEffect(() => { if (m) load(); }, [key]);
  if (!m) return <p>You do not have access to this module.</p>;

  const show = (f, v) => {
    if (v === null || v === undefined || v === '') return '—';
    if (f.type === 'ref') return meta.refs[f.ref].find((o) => o.id === v)?.label || `#${v}`;
    if (MONEY.includes(f.name)) return inr(v);
    if (f.name === 'status' || f.name === 'stage' || f.name === 'priority') return <span className={`chip ${String(v).toLowerCase().replace(/ /g, '-')}`}>{v}</span>;
    return String(v);
  };
  const columns = m.fields.filter((f) => f.type !== 'textarea');
  const shown = rows.filter((r) => !search || columns.some((f) => String(f.type === 'ref' ? show(f, r[f.name]) : r[f.name] ?? '').toLowerCase().includes(search.toLowerCase())));
  const canAdd = m.canWrite || m.selfCreate;
  const selfOnly = m.selfCreate && !m.canWrite;

  async function save(e) {
    e.preventDefault();
    const { id, ...body } = edit;
    try {
      await api(`/portal/data/${key}${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body });
      setEdit(null); setMsg('Saved.'); load(); reload();
    } catch (err) { setMsg(err.message); }
  }
  const act = (fn) => fn().then(load).catch((e) => setMsg(e.message));
  const remove = (r) => confirm('Delete this record? This cannot be undone.') && act(() => api(`/portal/data/${key}/${r.id}`, { method: 'DELETE' }));
  const decide = (r, status) => act(() => api(`/portal/data/${key}/${r.id}`, { method: 'PUT', body: { status } }));

  function exportCsv() {
    // Quote every cell and neutralise spreadsheet formulas.
    const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
    const csv = [columns.map((f) => cell(f.label)), ...shown.map((r) => columns.map((f) => cell(f.type === 'ref' ? meta.refs[f.ref].find((o) => o.id === r[f.name])?.label : r[f.name])))].map((l) => l.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
    a.download = `${key}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <div className="head"><h1>{m.label}</h1>
        <div className="row">
          <input placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
          <button className="ghost" onClick={exportCsv}>Export CSV</button>
          {key === 'payslips' && m.canWrite && <>
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Payroll month" />
            <button className="ghost" onClick={() => api('/portal/payroll/run', { method: 'POST', body: { month } }).then((r) => { setMsg(`${r.created} payslips created.`); load(); }).catch((e) => setMsg(e.message))}>Run payroll</button>
          </>}
          {canAdd && <button className="button" onClick={() => { setEdit(selfOnly ? { employee_id: meta.refs.employees[0]?.id, status: 'Pending' } : {}); setMsg(''); }}>+ Add</button>}
        </div>
      </div>
      {msg && <p role="status">{msg}</p>}
      <div className="panel-card scroll"><table>
        <thead><tr>{columns.map((f) => <th key={f.name}>{f.label}</th>)}{m.extra.includes('check_in') && <><th>Check in</th><th>Check out</th></>}<th /></tr></thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id}>
              {columns.map((f) => <td key={f.name}>{show(f, r[f.name])}</td>)}
              {m.extra.includes('check_in') && <><td>{fmtTime(r.check_in)}</td><td>{fmtTime(r.check_out)}</td></>}
              <td className="actions-cell">
                {APPROVALS.includes(key) && m.canWrite && r.status === 'Pending' && <><button className="ghost" onClick={() => decide(r, 'Approved')}>Approve</button><button className="ghost" onClick={() => decide(r, 'Rejected')}>Reject</button></>}
                {key === 'payslips' && <button className="ghost" onClick={() => setSlip(r)}>View</button>}
                {m.canWrite && <><button className="ghost" onClick={() => { setEdit({ id: r.id, ...Object.fromEntries(m.fields.map((f) => [f.name, r[f.name] ?? ''])) }); setMsg(''); }}>Edit</button><button className="ghost danger" onClick={() => remove(r)}>Delete</button></>}
              </td>
            </tr>
          ))}
          {!shown.length && <tr><td colSpan={columns.length + 3}>No records.</td></tr>}
        </tbody>
      </table></div>
      {edit && (
        <div className="modal"><form className="panel-card form" onSubmit={save}>
          <h3>{edit.id ? 'Edit' : 'Add'} — {m.label}</h3>
          {m.fields.filter((f) => !selfOnly || !['status', 'employee_id'].includes(f.name)).map((f) => <Field key={f.name} f={f} refs={meta.refs} value={edit[f.name]} onChange={(v) => setEdit({ ...edit, [f.name]: v })} />)}
          <p className="error">{msg}</p>
          <div className="row"><button className="button">Save</button><button type="button" className="ghost" onClick={() => setEdit(null)}>Cancel</button></div>
        </form></div>
      )}
      {slip && (
        <div className="modal print"><div className="panel-card">
          <h2>Payslip — {slip.month}</h2>
          <p>{meta.refs.employees.find((e) => e.id === slip.employee_id)?.label}</p>
          <table><tbody><tr><td>Gross pay</td><td>{inr(slip.gross)}</td></tr><tr><td>Deductions</td><td>{inr(slip.deductions)}</td></tr><tr><th>Net pay</th><th>{inr(slip.net)}</th></tr></tbody></table>
          <div className="row no-print"><button className="button" onClick={() => print()}>Print / save PDF</button><button className="ghost" onClick={() => setSlip(null)}>Close</button></div>
        </div></div>
      )}
    </>
  );
}

const EMPTY_USER = { name: '', email: '', role: 'employee', employee_id: '', active: true, password: '' };
function Users({ meta }) {
  const [rows, setRows] = useState([]);
  const [log, setLog] = useState([]);
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState('');
  const load = () => { api('/admin/users').then(setRows).catch((e) => setMsg(e.message)); api('/admin/audit').then(setLog).catch(() => {}); };
  useEffect(load, []);
  const set = (k) => (e) => setEdit({ ...edit, [k]: k === 'active' ? e.target.checked : e.target.value });
  async function save(e) {
    e.preventDefault();
    const { id, ...body } = edit;
    try { await api(id ? `/admin/users/${id}` : '/admin/users', { method: id ? 'PUT' : 'POST', body }); setEdit(null); setMsg('Saved.'); load(); }
    catch (err) { setMsg(err.message); }
  }
  return (
    <>
      <div className="head"><h1>Users and access</h1><button className="button" onClick={() => { setEdit(EMPTY_USER); setMsg(''); }}>+ Add user</button></div>
      <p role="status">{!edit && msg}</p>
      <div className="panel-card scroll"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th /></tr></thead>
        <tbody>{rows.map((u) => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td><span className="chip">{u.active ? 'Active' : 'Disabled'}</span></td>
          <td><button className="ghost" onClick={() => { setEdit({ ...u, employee_id: u.employee_id || '', password: '' }); setMsg(''); }}>Edit</button></td></tr>)}</tbody>
      </table></div>
      <div className="panel-card scroll"><h3>Recent activity</h3><table><tbody>{log.slice(0, 30).map((l) => <tr key={l.id}><td>{new Date(l.at).toLocaleString('en-IN')}</td><td>{l.email}</td><td>{l.action}</td><td>{l.detail}</td></tr>)}</tbody></table></div>
      {edit && (
        <div className="modal"><form className="panel-card form" onSubmit={save}>
          <h3>{edit.id ? 'Edit user' : 'New user'}</h3>
          <label>Name<input required value={edit.name} onChange={set('name')} /></label>
          <label>Email<input type="email" required value={edit.email} onChange={set('email')} /></label>
          <label>Role<select value={edit.role} onChange={set('role')}>{['admin', 'hr', 'manager', 'sales', 'employee'].map((r) => <option key={r}>{r}</option>)}</select></label>
          <label>Linked employee<select value={edit.employee_id} onChange={set('employee_id')}><option value="">None</option>{meta.refs.employees.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
          <label>{edit.id ? 'New password (optional)' : 'Password'}<input type="password" autoComplete="new-password" required={!edit.id} minLength={10} value={edit.password} onChange={set('password')} /></label>
          <label className="check"><input type="checkbox" checked={edit.active} onChange={set('active')} /> Active</label>
          <p className="error">{msg}</p>
          <div className="row"><button className="button">Save</button><button type="button" className="ghost" onClick={() => setEdit(null)}>Cancel</button></div>
        </form></div>
      )}
    </>
  );
}

function Password({ onDone }) {
  const [msg, setMsg] = useState('');
  async function save(e) {
    e.preventDefault();
    try { await api('/auth/password', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) }); onDone(); }
    catch (err) { setMsg(err.message); }
  }
  return (
    <form className="panel-card form narrow" onSubmit={save}>
      <h1>Change password</h1>
      <label>Current password<input name="current" type="password" required autoComplete="current-password" /></label>
      <label>New password (10+ characters, letters and numbers)<input name="next" type="password" required minLength={10} autoComplete="new-password" /></label>
      <button className="button">Change and sign in again</button>
      <p className="error">{msg}</p>
    </form>
  );
}

export default function Portal() {
  const [user, setUser] = useState(undefined);
  const [meta, setMeta] = useState(null);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const loadMeta = () => api('/portal/meta').then(setMeta).catch(() => {});
  useEffect(() => {
    document.title = 'Whatsoft Portal';
    api('/auth/me').then((r) => setUser(r.user)).catch(() => setUser(null));
    const out = () => { setUser(null); setMeta(null); };
    addEventListener('signed-out', out);
    return () => removeEventListener('signed-out', out);
  }, []);
  useEffect(() => { if (user) loadMeta(); }, [user]);
  useEffect(() => setMenu(false), [pathname]);

  if (user === undefined) return <div className="loading">Loading…</div>;
  if (!user) return <Login onLogin={setUser} />;
  if (!meta) return <div className="loading">Loading…</div>;

  const groups = {};
  for (const [key, m] of Object.entries(meta.modules)) (groups[m.group] ||= []).push([key, m.label]);
  const signOut = () => api('/auth/logout', { method: 'POST' }).finally(() => { setUser(null); setMeta(null); });

  return (
    <div className="portal">
      <button className="side-toggle ghost" onClick={() => setMenu(!menu)} aria-expanded={menu}>☰ Menu</button>
      <aside className={menu ? 'open' : ''}>
        <Link to="/portal" className="logo">Whatsoft<span>Portal</span></Link>
        <NavLink to="/portal" end>Dashboard</NavLink>
        {Object.entries(groups).map(([g, list]) => <div key={g}><h4>{g}</h4>{list.map(([k, l]) => <NavLink key={k} to={`/portal/m/${k}`}>{l}</NavLink>)}</div>)}
        {user.role === 'admin' && <div><h4>Admin</h4>
          <NavLink to="/portal/content">Website pages</NavLink><NavLink to="/portal/settings">Website settings</NavLink>
          <NavLink to="/portal/media">Images and GIFs</NavLink><NavLink to="/portal/users">Users and access</NavLink></div>}
        <div><h4>{user.role}</h4><NavLink to="/portal/password">Change password</NavLink><a href="/" target="_blank" rel="noreferrer">View website</a><button onClick={signOut}>Sign out</button></div>
      </aside>
      <section className="work">
        <Routes>
          <Route index element={<Dashboard user={user} />} />
          <Route path="m/:key" element={<Module key={pathname} meta={meta} reload={loadMeta} />} />
          {user.role === 'admin' && <>
            <Route path="content" element={<Pages />} /><Route path="settings" element={<Settings />} />
            <Route path="media" element={<Media />} /><Route path="users" element={<Users meta={meta} />} />
          </>}
          <Route path="password" element={<Password onDone={() => { setUser(null); setMeta(null); }} />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </section>
    </div>
  );
}
