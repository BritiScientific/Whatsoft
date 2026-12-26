import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { api, safeLink } from '../api.js';

const Ctx = createContext(null);
const PATH = { product: '/products', service: '/services', project: '/projects', training: '/training', post: '/blog' };
const href = (p) => `${PATH[p.type] || ''}/${p.slug}`;

export function A({ to, children, ...rest }) {
  const url = safeLink(to);
  return url.startsWith('/') ? <Link to={url} {...rest}>{children}</Link> : <a href={url} {...rest}>{children}</a>;
}
const Arrow = () => (
  <svg className="arrow" viewBox="0 0 20 12" aria-hidden="true"><path d="M1 6h17M13 1l5 5-5 5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cta = ({ to, children, light }) => <A to={to} className={light ? 'cta light' : 'cta'}><span>{children}</span><Arrow /></A>;

// Fades content in as it scrolls into view.
function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.08 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

// A screenshot in a browser frame. Click to enlarge.
function Shot({ image, eager }) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  if (!image.url || broken) return null;
  return (
    <figure className="shot">
      <button onClick={() => setOpen(true)} aria-label={`Enlarge ${image.caption || 'screenshot'}`}>
        <span className="bar"><i /><i /><i /></span>
        <img src={image.url} alt={image.caption || ''} loading={eager ? 'eager' : 'lazy'} onError={() => setBroken(true)} />
      </button>
      <figcaption>{image.caption}</figcaption>
      {open && createPortal(<div className="lightbox" onClick={() => setOpen(false)}><img src={image.url} alt={image.caption || ''} /></div>, document.body)}
    </figure>
  );
}

function Card({ p, i = 0 }) {
  return (
    <Reveal delay={(i % 3) * 90}>
      <Link to={href(p)} className="card">
        <div className="thumb">{p.cover && <img src={p.cover} alt="" loading="lazy" />}</div>
        <h3>{p.title}</h3>
        <p>{p.summary}</p>
        <span className="more">View details →</span>
      </Link>
    </Reveal>
  );
}

function Block({ b }) {
  const items = b.items || [];
  if (b.type === 'cta') return (
    <Reveal className="wrap section"><div className="banner"><div><h2>{b.heading}</h2><p>{b.text}</p></div><Cta to={b.link} light>{b.button}</Cta></div></Reveal>
  );
  if (b.type === 'gallery') {
    const images = (b.images || []).filter((i) => i.url);
    return images.length ? (
      <section className="wrap section"><h2>{b.heading}</h2>
        {images.map((i, n) => (
          <Reveal key={n} className={i.text ? 'explain' : 'explain solo'}>
            <Shot image={i.text ? { url: i.url, caption: '' } : i} />
            {i.text && <div><h3>{i.caption}</h3><p>{i.text}</p></div>}
          </Reveal>
        ))}
      </section>
    ) : null;
  }
  return (
    <Reveal className="wrap section">
      <h2>{b.heading}</h2>
      {b.text && <p className="lead">{b.text}</p>}
      {b.type === 'media' && b.url && (/\.mp4($|\?)/i.test(b.url) ? <video className="media" src={b.url} autoPlay muted loop playsInline /> : <img className="media" src={b.url} alt={b.heading || ''} />)}
      {(b.type === 'features' || b.type === 'steps') && (
        <div className={`grid three ${b.type}`}>{items.map((it, n) => (
          <div className="tile" key={n}><span className="num">{String(n + 1).padStart(2, '0')}</span><h3>{it.title}</h3><p>{it.text}</p></div>
        ))}</div>
      )}
      {b.type === 'plans' && <div className="grid three plans">{items.map((it, n) => (
        <div className="tile" key={n}><h3>{it.title}</h3><b>{it.price}</b><ul>{String(it.text || '').split('\n').filter(Boolean).map((l, k) => <li key={k}>{l}</li>)}</ul><Cta to="/contact?demo=1">Request a demo</Cta></div>
      ))}</div>}
      {b.type === 'faq' && <div className="faq">{items.map((it, n) => <details className="tile" key={n} open={!n}><summary>{it.title}</summary><p>{it.text}</p></details>)}</div>}
      {b.type === 'stats' && <div className="grid three">{items.map((it, n) => <div className="stat" key={n}><b>{it.value}</b><span>{it.label}</span></div>)}</div>}
    </Reveal>
  );
}

// Small line icons drawn for this site, keyed by service address.
const ICONS = {
  recruitment: 'M11 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM16 16l5 5M11 8v6M8 11h6',
  performance: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.400 9.3l6-.7z',
  expenses: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',
  timesheets: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2',
  'customer-crm': 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 15c2 .8 3 2.6 3 5',
  hrms: 'M4 7h16v13H4zM9 7V4h6v3M4 12h16',
  'seo-tracker': 'M3 17l6-6 4 4 8-8M15 7h6v6',
  'marketing-tracker': 'M12 3v9h9a9 9 0 1 1-9-9zM16 3a8 8 0 0 1 5 5h-5z',
  'website-cms': 'M3 5h18v14H3zM3 9h18M9 9v10',
  'web-development': 'M3 5h18v14H3zM3 9h18M7 7h.01M9 13l-2 2 2 2M15 13l2 2-2 2',
  'digital-marketing': 'M4 10v4h4l8 5V5l-8 5zM19 9a4 4 0 0 1 0 6',
  seo: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5M7 11l2-2 2 2 2-3',
  'sales-tracking': 'M4 20V10M10 20V4M16 20v-7M3 20h18',
  'custom-software': 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  'ai-solutions': 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 17v4M17 19h4',
  support: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6',
};
const Icon = ({ slug }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[slug] || 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'} /></svg>
);

function Tour({ items }) {
  const [active, setActive] = useState(0);
  const item = items[active] || items[0];
  if (!item) return null;
  return (
    <div className="tour">
      <div className="tabs" role="tablist">
        {items.map((t, i) => (
          <button key={i} role="tab" aria-selected={t === item} onClick={() => setActive(i)}><b>{t.title}</b><span>{t.text}</span></button>
        ))}
      </div>
      <div className="stage"><Shot key={item.url} image={{ url: item.url, caption: item.title }} /></div>
    </div>
  );
}

function Home() {
  const { home, pages } = useContext(Ctx);
  const { site } = useContext(Ctx);
  useEffect(() => { document.title = home.seoTitle || `${site.brand} | ${site.tagline}`; }, [home, site]);
  const of = (t, n) => pages.filter((p) => p.type === t).slice(0, n);
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <p className="eyebrow glass"><i />{home.eyebrow}</p>
          <h1>{home.title1}<br />{home.title2} <span className="mark">{home.highlight}</span></h1>
          <p className="tag">{home.tagline}</p>
          <div className="actions"><Cta to={home.buttonLink}>{home.buttonText}</Cta><A to={home.secondLink} className="pill glass">{home.secondText}</A></div>
          <div className="stats">{(home.stats || []).map((s, i) => <div className="glass" key={i}><b>{s.value}</b><span>{s.label}</span></div>)}</div>
        </div>
        <div className="hero-art">
          {home.heroImage && <div className="photo glass"><img src={home.heroImage} alt="" /></div>}
          <div className="screen"><Shot eager image={{ url: home.heroScreen, caption: '' }} /></div>
          {(home.floaters || []).slice(0, 3).map((c, i) => <div className={`floater glass f${i}`} key={i}><i>✓</i><p><b>{c.title}</b><span>{c.text}</span></p></div>)}
        </div>
      </section>
      <div className="marquee glass" aria-label="What we do">
        <div>{[...(home.technologies || []), ...(home.technologies || [])].map((t, i) => <span key={i}>{t}<i>✦</i></span>)}</div>
      </div>
      <section className="wrap section">
        <h2 className="title">{home.servicesTitle}</h2>
        <div className="bento">
          {of('service', 8).map((p, i) => (
            <Reveal key={p.slug} delay={(i % 4) * 70} className={`cell c${i}`}>
              <Link to={href(p)}>
                {p.cover && <img src={p.cover} alt="" loading="lazy" />}
                <div className="glass"><Icon slug={p.slug} /><h3>{p.title}</h3><p>{p.summary}</p></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      {of('product', 1).length > 0 && (
        <section className="wrap section">
          <h2 className="title">{home.productsTitle || 'Our products'}</h2>
          <div className="grid three">{of('product', 6).map((p, i) => <Card key={p.slug} p={p} i={i} />)}</div>
        </section>
      )}
      <section className="wrap section journey">
        <h2 className="title">{home.journeyTitle}</h2>
        <ol>{(home.journey || []).map((j, i) => (
          <li key={i}><Reveal delay={i * 120} className="glass step">
            {j.url && <img src={j.url} alt="" loading="lazy" />}
            <em>{i + 1}</em><h3>{j.title}</h3><p>{j.text}</p>
          </Reveal></li>
        ))}</ol>
      </section>
      <section className="wrap section">
        <h2 className="title">{home.tourTitle}</h2>
        <Tour items={home.tour || []} />
      </section>
      <section className="wrap section">
        <h2 className="title">{home.galleryTitle}</h2>
        <div className="mosaic">{(home.photos || []).filter((g) => g.url).map((g, i) => (
          <Reveal key={i} delay={(i % 3) * 80} className={`m${i % 6}`}>
            <figure><img src={g.url} alt={g.caption || ''} loading="lazy" />{g.caption && <figcaption className="glass">{g.caption}</figcaption>}</figure>
          </Reveal>
        ))}</div>
      </section>
      <section className="wrap section">
        <h2 className="title">Selected work</h2>
        <div className="work-list">
          {of('project', 4).map((p) => (
            <Reveal key={p.slug}>
              <Link to={href(p)} className="glass">
                <div className="pic">{p.cover && <img src={p.cover} alt="" loading="lazy" />}</div>
                <div><h3>{p.title}</h3><p>{p.summary}</p><span>Read the story →</span></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <Block b={{ type: 'cta', heading: 'Starting something? Build it with us.', text: 'Tell us the idea. We will suggest the smallest version worth launching.', button: 'Talk to our team', link: '/contact' }} />
    </>
  );
}

const LISTS = {
  product: ['Our products', 'Ready business tools that start with your customer and grow with your team. Open one to see how it works.'],
  service: ['Our services', 'Website development, digital marketing, SEO, sales tracking, HRMS and whatever your business needs next.'],
  project: ['Our projects', 'Business systems and digital products we build. Open a project for its description and screenshots.'],
  training: ['Training sessions', 'Practical sessions for students, professionals and teams.'],
  post: ['Blog', 'Notes on software, design and technology for growing teams.'],
};
function List({ type }) {
  const { site, pages } = useContext(Ctx);
  useEffect(() => { document.title = `${LISTS[type][0]} | ${site.brand}`; }, [type, site]);
  return (
    <>
      <header className="page-head wrap"><h1>{LISTS[type][0]}</h1><p className="lead">{LISTS[type][1]}</p></header>
      <section className="wrap section grid three">{pages.filter((p) => p.type === type).map((p, i) => <Card key={p.slug} p={p} i={i} />)}</section>
    </>
  );
}

function Page() {
  const { slug } = useParams();
  const { site, pages } = useContext(Ctx);
  const [state, setState] = useState({});
  useEffect(() => {
    let live = true;
    setState({});
    api(`/pages/${encodeURIComponent(slug)}`).then((page) => {
      if (!live) return;
      setState({ page });
      document.title = page.meta_title || `${page.title} | ${site.brand}`;
    }).catch((e) => live && setState({ error: e.message }));
    return () => { live = false; };
  }, [slug]);
  const { page, error } = state;
  const siblings = ['product', 'service'].includes(page?.type) ? pages.filter((p) => p.type === page.type) : [];
  if (error) return <div className="page-head wrap"><h1>Page not found</h1><p><Link to="/">Back to home</Link></p></div>;
  if (!page) return <div className="loading">Loading…</div>;
  return (
    <>
      <header className="page-head wrap">
        {siblings.length > 1 && <div className="subnav">{siblings.map((p) => <NavLink key={p.slug} to={href(p)}>{p.title}</NavLink>)}</div>}
        <h1>{page.title}</h1>
        <p className="lead">{page.summary}</p>
        {page.cover && <img className="cover" src={page.cover} alt="" />}
      </header>
      {page.blocks.map((b, i) => <Block key={`${page.slug}-${i}`} b={b} />)}
    </>
  );
}

function Contact() {
  const { site, pages } = useContext(Ctx);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = 'Contact | ' + site.brand; }, [site]);
  const demo = new URLSearchParams(useLocation().search).has('demo');
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setStatus('');
    try {
      await api('/inquiry', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
      form.reset();
      setStatus('Thank you. We have received your message.');
    } catch (err) { setStatus(err.message); }
    setBusy(false);
  }
  return (
    <>
      <header className="page-head wrap"><h1>{demo ? 'Request a demo' : "Let's build together"}</h1><p className="lead">{demo ? 'Tell us your team size and what you want to see. We will contact you to arrange a walkthrough.' : 'Tell us about your website, software, dashboard, portal or marketing requirement.'}</p></header>
      <section className="wrap section split top">
        <div className="tile">
          <h3>Email</h3><p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <h3>Phone</h3><p><a href={`tel:${site.phone}`}>{site.phone}</a></p>
          <h3>Location</h3><p>{site.address}</p>
        </div>
        <form className="tile form" onSubmit={send}>
          <label>Your name<input name="name" required minLength={2} autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Phone<input name="phone" autoComplete="tel" /></label>
          <label>Service<select name="service" key={demo ? 'demo' : 'contact'} defaultValue={demo ? 'HRMS demo' : ''}><option value="">Select a service</option><option>HRMS demo</option>{pages.filter((p) => p.type === 'service').map((p) => <option key={p.slug}>{p.title}</option>)}</select></label>
          <label>Your project<textarea name="message" rows={4} required minLength={5} /></label>
          <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="button" disabled={busy}>{busy ? 'Sending…' : 'Send enquiry'}</button>
          <p role="status">{status}</p>
        </form>
      </section>
    </>
  );
}

// Products and Services open a list of their pages. New pages appear here on their own.
function MenuItem({ item, pages }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const link = safeLink(item.link);
  const of = (type) => pages.filter((p) => p.type === type).map((p) => ({ label: p.title, link: href(p), text: p.summary, slug: p.slug }));
  const groups = (link === '/products' ? [['Products', of('product')], ['Services', of('service')]]
    : link === '/services' ? [['', of('service')]]
    : [['', (item.children || []).map((c) => ({ ...c, text: pages.find((p) => href(p) === c.link)?.summary }))]]).filter(([, rows]) => rows.length);
  if (!groups.length) return <NavLink to={link}>{item.label}</NavLink>;
  return (
    <div className={`drop ${open ? 'open' : ''}`} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <NavLink to={link}>{item.label}</NavLink>
      <button type="button" aria-label={`Show ${item.label}`} aria-expanded={open} onClick={() => setOpen(!open)}>▾</button>
      <div className={`sub ${groups.length > 1 ? 'wide' : ''}`}>{groups.map(([name, rows]) => (
        <div key={name}>{name && <h5>{name}</h5>}{rows.map((c, i) => <A key={i} to={c.link} onClick={() => setOpen(false)}>{c.slug && <Icon slug={c.slug} />}<span><b>{c.label}</b>{c.text && <small>{c.text}</small>}</span></A>)}</div>
      ))}</div>
    </div>
  );
}

// Logo with the rest of the company name beside it.
function Brand({ site }) {
  const words = String(site.companyLine || '').trim().split(' ').filter(Boolean);
  return (
    <Link to="/" className="brand">
      {site.logo ? <img src={site.logo} alt={site.brand} /> : <b>{site.brand}</b>}
      {words.length > 0 && <span><b>{words[0]}</b>{words.slice(1).join(' ')}</span>}
    </Link>
  );
}

const SOCIAL = {
  facebook: 'M14 8h3V4h-3c-2.500 0-4 1.6-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 7h.01',
  linkedin: 'M5 9v11M5 4v.1M10 20V9M10 13c0-5 9-6 9 1v6',
  x: 'M4 4l16 16M20 4L4 20',
  youtube: 'M3 8c0-2 1-2.5 3-2.700 4-.4 8-.4 12 0 2 .2 3 .7 3 2.700v8c0 2-1 2.500-3 2.700-4 .4-8 .4-12 0-2-.2-3-.7-3-2.700zM10 9l5 3-5 3z',
  whatsapp: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.500-2-1-1 1c-1-.5-2-1.500-2.500-2.500l1-1-1-2z',
};
// A filled-in address makes the icon a link; a blank one shows the icon only.
function Social({ items = [] }) {
  return (
    <div className="social">{items.filter((s) => s.label).map((s, i) => {
      const icon = <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SOCIAL[s.label.toLowerCase()] || 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'} /></svg>;
      return s.link ? <a key={i} href={safeLink(s.link)} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>{icon}</a> : <span key={i} title={s.label}>{icon}</span>;
    })}</div>
  );
}

export default function Site() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { api('/site').then(setData).catch((e) => setError(e.message)); }, []);
  useEffect(() => { setOpen(false); scrollTo(0, 0); }, [pathname]);
  if (error) return <div className="loading">{error}</div>;
  if (!data) return <div className="loading">Loading…</div>;
  const { site } = data;
  const theme = { '--logo': `${Math.min(260, Math.max(60, Number(site.logoWidth) || 160))}px` };
  return (
    <Ctx.Provider value={data}>
      <div className="site" style={theme}>
        <nav className="topbar">
          <Brand site={site} />
          <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
          <div className={`links ${open ? 'open' : ''}`}>
            {(site.menu || []).map((m, i) => <MenuItem key={i} item={m} pages={data.pages} />)}
          </div>
          <Link to="/portal" className="signin">Sign in</Link>
          <Link to="/contact?demo=1" className="cta small"><span>{site.demoButton || 'Request Demo'}</span></Link>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/contact" element={<Contact />} />
            {Object.entries(PATH).map(([type, path]) => <Route key={type} path={path} element={<List type={type} />} />)}
            {Object.values(PATH).map((path) => <Route key={path} path={`${path}/:slug`} element={<Page />} />)}
            <Route path="/:slug" element={<Page />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="wrap">
            <div><Brand site={site} /><p>{site.tagline}</p><Social items={site.social} /></div>
            <div><h4>Products</h4>{data.pages.filter((p) => p.type === 'product').slice(0, 6).map((p) => <Link key={p.slug} to={href(p)}>{p.title}</Link>)}</div>
            <div><h4>Services</h4>{data.pages.filter((p) => p.type === 'service').slice(0, 6).map((p) => <Link key={p.slug} to={href(p)}>{p.title}</Link>)}</div>
            <div><h4>Company</h4>{(site.menu || []).map((m, i) => <A key={i} to={m.link}>{m.label}</A>)}<Link to="/contact">Contact</Link></div>
            <div><h4>Contact</h4><a href={`mailto:${site.email}`}>{site.email}</a><a href={`tel:${site.phone}`}>{site.phone}</a></div>
          </div>
          <p className="wrap giant" aria-hidden="true">{site.brand}</p>
          <p className="wrap copy">© {new Date().getFullYear()} {[site.brand, site.companyLine].filter(Boolean).join(' ')}. All rights reserved.</p>
        </footer>
      </div>
    </Ctx.Provider>
  );
}
