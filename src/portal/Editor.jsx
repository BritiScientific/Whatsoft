import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { PRESETS, applyTheme } from '../theme.js';

const label = (k) => k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
const isMedia = (k) => /^(url|cover|logo|video|poster|heroImage|heroScreen)$/.test(k);
const isLong = (k, v) => /text|address|summary|description|Text/.test(k) || v.length > 80;
const EMPTY_ITEM = { social: { label: '', link: '' }, floaters: { title: '', text: '' }, journey: { title: '', text: '', url: '' }, photos: { url: '', caption: '' }, tour: { title: '', text: '', url: '' }, menu: { label: '', link: '/', children: [] }, children: { label: '', link: '/' }, stats: { value: '', label: '' }, technologies: '', images: { url: '', caption: '', text: '' }, items: { title: '', text: '' } };

export function MediaInput({ value, onChange }) {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    try { onChange((await api('/admin/media', { method: 'POST', body })).url); setError(''); }
    catch (err) { setError(err.message); }
    e.target.value = '';
  }
  return (
    <div className="media-input">
      <div className="row">
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Image / GIF / video address" />
        <label className="ghost file">Upload<input type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4" onChange={upload} /></label>
        <button type="button" className="ghost" onClick={() => (list ? setList(null) : api('/admin/media').then(setList).catch((e) => setError(e.message)))}>Library</button>
      </div>
      {value && !/\.mp4($|\?)/i.test(value) && <img src={value} alt="" />}
      {list && <div className="picker">{list.length ? list.map((m) => <button type="button" key={m.name} onClick={() => { onChange(m.url); setList(null); }}>{m.name.endsWith('.mp4') ? m.name : <img src={m.url} alt={m.name} />}</button>) : <p>Nothing uploaded yet.</p>}</div>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

// Renders an edit form for any JSON value: settings and page blocks share it.
export function JsonEditor({ name, value, onChange }) {
  if (Array.isArray(value)) {
    const set = (i, v) => onChange(value.map((x, j) => (j === i ? v : x)));
    const move = (i, d) => { const a = [...value]; [a[i], a[i + d]] = [a[i + d], a[i]]; onChange(a); };
    return (
      <fieldset>
        <legend>{label(name)}</legend>
        {value.map((item, i) => (
          <div className="list-item" key={i}>
            <div className="grow"><JsonEditor name={`${name} ${i + 1}`} value={item} onChange={(v) => set(i, v)} /></div>
            <div className="tools">
              <button type="button" disabled={!i} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove">✕</button>
            </div>
          </div>
        ))}
        <button type="button" className="ghost" onClick={() => onChange([...value, structuredClone(EMPTY_ITEM[name] ?? '')])}>+ Add</button>
      </fieldset>
    );
  }
  if (value && typeof value === 'object') return (
    <div className="object">{Object.entries(value).filter(([k]) => k !== 'type').map(([k, v]) => <JsonEditor key={k} name={k} value={v} onChange={(nv) => onChange({ ...value, [k]: nv })} />)}</div>
  );
  const v = String(value ?? '');
  if (name === 'accentColor') return (
    <div className="field"><span>Theme colour (used across the website and portal)</span>
      <div className="swatches">{PRESETS.map(([n, c]) => <button type="button" key={c} title={n} aria-label={n} aria-pressed={v.toLowerCase() === c.toLowerCase()} style={{ background: c }} onClick={() => onChange(c)} />)}</div>
      <label>Or pick your own<input type="color" value={v} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  );
  if (name === 'googleVerification') return <label>Google Search Console verification (paste the HTML tag or its code)<input value={v} onChange={(e) => onChange(e.target.value)} /></label>;
  if (isMedia(name)) return <div className="field"><span>{label(name)}</span><MediaInput value={v} onChange={onChange} /></div>;
  return <label>{label(name)}{isLong(name, v) ? <textarea rows={3} value={v} onChange={(e) => onChange(e.target.value)} /> : <input value={v} onChange={(e) => onChange(e.target.value)} />}</label>;
}

const NEW_BLOCK = {
  text: { heading: 'Heading', text: '' },
  features: { heading: 'Features', items: [{ title: '', text: '' }] },
  steps: { heading: 'Process', items: [{ title: '', text: '' }] },
  stats: { heading: 'Numbers', items: [{ value: '', label: '' }] },
  gallery: { heading: 'Screenshots', images: [{ url: '', caption: '', text: '' }] },
  media: { heading: 'Image or video', text: '', url: '' },
  plans: { heading: 'Plans', items: [{ title: '', price: '', text: '' }] },
  faq: { heading: 'Common questions', items: [{ title: '', text: '' }] },
  cta: { heading: 'Have a project in mind?', text: '', button: 'Contact us', link: '/contact' },
};
const BLANK = { type: 'page', slug: '', title: '', summary: '', cover: '', blocks: [], meta_title: '', meta_description: '', published: true, sort: 100 };

export function Pages() {
  const [pages, setPages] = useState([]);
  const [page, setPage] = useState(null);
  const [msg, setMsg] = useState('');
  const load = () => api('/admin/pages').then(setPages).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  const set = (k, v) => setPage((p) => ({ ...p, [k]: v }));
  const setBlocks = (blocks) => set('blocks', blocks);
  async function save(e) {
    e.preventDefault();
    const { id, ...body } = page;
    try {
      const r = await api(id ? `/admin/pages/${id}` : '/admin/pages', { method: id ? 'PUT' : 'POST', body });
      setPage({ ...page, id: r.id });
      setMsg('Saved. The website is updated.');
      load();
    } catch (err) { setMsg(err.message); }
  }
  async function remove() {
    if (!confirm(`Delete the page "${page.title}"? This cannot be undone.`)) return;
    try { await api(`/admin/pages/${page.id}`, { method: 'DELETE' }); setPage(null); load(); }
    catch (err) { setMsg(err.message); }
  }
  if (!page) return (
    <>
      <div className="head"><h1>Website pages</h1><button className="button" onClick={() => { setPage(BLANK); setMsg(''); }}>+ New page</button></div>
      {msg && <p className="error">{msg}</p>}
      <div className="panel-card scroll"><table>
        <thead><tr><th>Title</th><th>Type</th><th>Address</th><th>Status</th><th /></tr></thead>
        <tbody>{pages.map((p) => (
          <tr key={p.id}><td>{p.title}</td><td>{p.type}</td><td>{p.slug}</td><td><span className="chip">{p.published ? 'Published' : 'Draft'}</span></td>
            <td><button className="ghost" onClick={() => { setPage(p); setMsg(''); }}>Edit</button></td></tr>))}
        </tbody>
      </table></div>
    </>
  );
  const blocks = page.blocks;
  const move = (i, d) => { const a = [...blocks]; [a[i], a[i + d]] = [a[i + d], a[i]]; setBlocks(a); };
  return (
    <form onSubmit={save}>
      <div className="head">
        <h1>{page.id ? 'Edit page' : 'New page'}</h1>
        <div className="row">
          <button type="button" className="ghost" onClick={() => setPage(null)}>Back</button>
          {page.id && <button type="button" className="ghost danger" onClick={remove}>Delete</button>}
          <button className="button">Save</button>
        </div>
      </div>
      <p role="status">{msg}</p>
      <div className="panel-card form">
        <label>Title<input required value={page.title} onChange={(e) => set('title', e.target.value)} /></label>
        <label>Address (slug)<input required value={page.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={(e) => set('slug', e.target.value)} /></label>
        <label>Type<select value={page.type} onChange={(e) => set('type', e.target.value)}>{['page', 'product', 'service', 'project', 'training', 'post'].map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Order<input type="number" min="0" value={page.sort} onChange={(e) => set('sort', e.target.value)} /></label>
        <label>Summary<textarea rows={2} value={page.summary} onChange={(e) => set('summary', e.target.value)} /></label>
        <div className="field"><span>Cover image</span><MediaInput value={page.cover} onChange={(v) => set('cover', v)} /></div>
        <label>SEO title<input maxLength={120} value={page.meta_title} onChange={(e) => set('meta_title', e.target.value)} /></label>
        <label>SEO description<textarea rows={2} maxLength={320} value={page.meta_description} onChange={(e) => set('meta_description', e.target.value)} /></label>
        <label className="check"><input type="checkbox" checked={page.published} onChange={(e) => set('published', e.target.checked)} /> Published</label>
      </div>
      {blocks.map((b, i) => (
        <div className="panel-card form" key={i}>
          <div className="head"><h3>{b.type} section</h3>
            <div className="tools">
              <button type="button" disabled={!i} onClick={() => move(i, -1)} aria-label="Move section up">↑</button>
              <button type="button" disabled={i === blocks.length - 1} onClick={() => move(i, 1)} aria-label="Move section down">↓</button>
              <button type="button" onClick={() => setBlocks(blocks.filter((_, j) => j !== i))} aria-label="Remove section">✕</button>
            </div>
          </div>
          <JsonEditor name="section" value={b} onChange={(v) => setBlocks(blocks.map((x, j) => (j === i ? v : x)))} />
        </div>
      ))}
      <div className="row wrap-row">{Object.entries(NEW_BLOCK).map(([type, d]) => <button type="button" className="ghost" key={type} onClick={() => setBlocks([...blocks, structuredClone({ type, ...d })])}>+ {type}</button>)}</div>
    </form>
  );
}

export function Settings() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('home');
  const [msg, setMsg] = useState('');
  useEffect(() => { api('/site').then(({ site, home }) => setData({ site, home })).catch((e) => setMsg(e.message)); }, []);
  async function save(e) {
    e.preventDefault();
    try { await api(`/admin/settings/${tab}`, { method: 'PUT', body: data[tab] }); setMsg('Saved. The website is updated.'); if (tab === 'site') applyTheme(data.site.accentColor); }
    catch (err) { setMsg(err.message); }
  }
  return (
    <form onSubmit={save}>
      <div className="head"><h1>Website settings</h1><button className="button" disabled={!data}>Save</button></div>
      <div className="row">{[['home', 'Home page'], ['site', 'Brand, colour and menu']].map(([k, t]) => <button type="button" key={k} className={`ghost ${tab === k ? 'on' : ''}`} onClick={() => { setTab(k); setMsg(''); }}>{t}</button>)}</div>
      <p role="status">{msg}</p>
      {data && <div className="panel-card form"><JsonEditor name={tab} value={data[tab]} onChange={(v) => setData({ ...data, [tab]: v })} /></div>}
    </form>
  );
}

export function Media() {
  const [list, setList] = useState([]);
  const [url, setUrl] = useState('');
  const load = () => api('/admin/media').then(setList).catch(() => {});
  useEffect(() => { load(); }, [url]);
  return (
    <>
      <div className="head"><h1>Images and GIFs</h1></div>
      <div className="panel-card"><p>Upload PNG, JPG, GIF, WEBP or MP4 (up to 20 MB). Uploaded files are public.</p><MediaInput value={url} onChange={setUrl} /></div>
      <div className="gallery">{list.map((m) => (
        <div className="panel-card" key={m.name}>
          {m.name.endsWith('.mp4') ? <video src={m.url} muted controls /> : <img src={m.url} alt="" />}
          <input readOnly value={m.url} onFocus={(e) => e.target.select()} />
          <button className="ghost danger" onClick={() => confirm('Delete this file? Pages using it will show nothing.') && api(`/admin/media/${m.name}`, { method: 'DELETE' }).then(load)}>Delete</button>
        </div>
      ))}</div>
    </>
  );
}
