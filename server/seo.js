// What search engines receive: per-page tags, readable content, structured data, sitemap and robots.
export const PREFIX = { product: '/products/', service: '/services/', project: '/projects/', training: '/training/', post: '/blog/', page: '/' };
export const LISTS = {
  '/products': ['product', 'Our products'], '/services': ['service', 'Our services'], '/projects': ['project', 'Our projects'],
  '/training': ['training', 'Training sessions'], '/blog': ['post', 'Blog'],
};
export const pathOf = (p) => PREFIX[p.type] + p.slug;

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const absolute = (base, url) => (!url ? '' : url.startsWith('/') ? base + url : url);

// Accepts either the code alone or the whole <meta> tag copied from Search Console.
export const verificationCode = (value) => {
  const s = String(value || '').trim();
  const code = s.match(/content=["']([^"']+)["']/)?.[1] ?? s;
  return /^[A-Za-z0-9_-]{10,100}$/.test(code) ? code : '';
};

// Decides what a public address is: a page, a redirect to its proper address, or not found.
export function resolve(pathname, pages, site, home) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const brand = site.brand || 'Whatsoft';
  if (path === '/') return { path, title: home.seoTitle || `${brand} | ${site.tagline || ''}`, description: home.seoDescription || home.tagline, heading: `${home.title1 || ''} ${home.title2 || ''} ${home.highlight || ''}`.trim(), links: pages };
  if (path === '/contact') return { path, title: `Contact | ${brand}`, description: `Contact ${brand}: ${site.email || ''} ${site.phone || ''}`.trim(), heading: 'Contact us', links: [] };
  if (LISTS[path]) {
    const [type, name] = LISTS[path];
    const items = pages.filter((p) => p.type === type);
    return { path, title: `${name} | ${brand}`, description: items.map((p) => p.title).join(', '), heading: name, links: items };
  }
  if (path === '/portal' || path.startsWith('/portal/')) return { path, title: `Sign in | ${brand}`, description: '', noindex: true };
  const page = pages.find((p) => p.slug === path.split('/').pop());
  if (!page) return { path, status: 404, title: `Page not found | ${brand}`, description: '', noindex: true, heading: 'Page not found', links: [] };
  if (pathOf(page) !== path) return { redirect: pathOf(page) };
  return { path, page, title: page.meta_title || `${page.title} | ${brand}`, description: page.meta_description || page.summary, heading: page.title, links: [] };
}

function structured(found, base, site) {
  const org = { '@type': 'Organization', name: site.brand, url: `${base}/`, logo: absolute(base, site.logo), email: site.email, telephone: site.phone, address: site.address };
  const graph = [org];
  const { page } = found;
  if (page) {
    const type = { service: 'Service', product: 'Product', post: 'BlogPosting' }[page.type] || 'WebPage';
    graph.push({ '@type': type, name: page.title, ...(type === 'BlogPosting' ? { headline: page.title } : {}), description: found.description, url: base + found.path, image: absolute(base, page.cover) || undefined });
    const list = Object.entries(LISTS).find(([, [t]]) => t === page.type);
    const crumbs = [['Home', '/'], ...(list ? [[list[1][1], list[0]]] : []), [page.title, found.path]];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: base + p })) });
  }
  // "<" is escaped so page text can never close the script tag.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

// Plain version of the page, replaced by React when it loads.
function body(found, site) {
  const nav = (site.menu || []).flatMap((m) => [m, ...(m.children || [])]).map((m) => `<a href="${esc(String(m.link).startsWith('/') ? m.link : '/')}">${esc(m.label)}</a>`).join(' ');
  const blocks = (found.page?.blocks || []).map((b) => `<section><h2>${esc(b.heading)}</h2>${b.text ? `<p>${esc(b.text)}</p>` : ''}${(b.images || []).map((i) => `<h3>${esc(i.caption)}</h3><p>${esc(i.text)}</p>`).join('')}${(b.items || []).map((i) => `<h3>${esc(i.title || i.value)}</h3><p>${esc(i.text || i.label)}</p>`).join('')}</section>`).join('');
  const links = (found.links || []).map((p) => `<li><a href="${esc(pathOf(p))}">${esc(p.title)}</a> ${esc(p.summary)}</li>`).join('');
  return `<div class="ssr"><nav>${nav}</nav><h1>${esc(found.heading)}</h1><p>${esc(found.description)}</p>${blocks}${links ? `<ul>${links}</ul>` : ''}</div>`;
}

export function render(html, found, base, { site, home }) {
  const url = base + found.path;
  const image = absolute(base, found.page?.cover || home.heroImage);
  const code = verificationCode(site.googleVerification);
  const tags = found.noindex ? ['<meta name="robots" content="noindex">'] : [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(site.brand)}">`,
    `<meta property="og:title" content="${esc(found.title)}">`,
    `<meta property="og:description" content="${esc(found.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    image ? `<meta property="og:image" content="${esc(image)}">` : '',
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${structured(found, base, site)}</script>`,
  ];
  if (code) tags.push(`<meta name="google-site-verification" content="${code}">`);
  // Replacer functions, so "$" in page text is not treated as a pattern.
  return html
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(found.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${esc(found.description)}">`)
    .replace('</head>', () => `${tags.join('\n')}\n</head>`)
    .replace('<div id="root"></div>', () => (found.noindex && !found.status ? '<div id="root"></div>' : `<div id="root">${body(found, site)}</div>`));
}

export const robots = (base) => `User-agent: *\nDisallow: /portal\nSitemap: ${base}/sitemap.xml\n`;

export function sitemap(base, pages) {
  const urls = [['/'], ['/contact'], ...Object.keys(LISTS).map((p) => [p]), ...pages.map((p) => [pathOf(p), p.updated_at])];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(([u, at]) => `<url><loc>${esc(encodeURI(base + u))}</loc>${at ? `<lastmod>${new Date(at).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`).join('')}</urlset>`;
}
