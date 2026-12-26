import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { query, one, exec, root, dataDir, today } from './db.js';
import { hashPassword, passwordProblem } from './auth.js';
import { content } from './content.js';
import { ABOUT, SCREENS } from './details.js';
import { PRODUCTS, SERVICE_MORE, SITE_PAGES, MENU, MODULE_PRODUCTS } from './catalog.js';

export async function migrate() {
  await exec(fs.readFileSync(path.join(root, 'server/schema.sql'), 'utf8'));
  if (!(await one('SELECT 1 AS x FROM users LIMIT 1'))) await firstRun();
  await addCatalog();
  await addHeaderMenu();
  await addModules();
  await addDetails();
  await addBrandLine();
}

async function firstRun() {

  const email = (process.env.ADMIN_EMAIL || 'admin@whatsoft.local').toLowerCase();
  let password = process.env.ADMIN_PASSWORD;
  if (password && passwordProblem(password)) throw new Error(`ADMIN_PASSWORD: ${passwordProblem(password)}`);
  if (!password) {
    password = `Ws1-${crypto.randomBytes(9).toString('base64url')}`;
    fs.writeFileSync(path.join(dataDir, 'first-login.txt'), `Email: ${email}\nPassword: ${password}\nChange it after signing in, then delete this file.\n`);
    console.log('First admin login written to data/first-login.txt');
  }

  for (const [key, value] of Object.entries(content.settings))
    await query('INSERT INTO settings VALUES ($1,$2) ON CONFLICT (key) DO NOTHING', [key, JSON.stringify(value)]);
  let sort = 0;
  for (const p of content.pages)
    await query('INSERT INTO pages (type,slug,title,summary,cover,blocks,sort) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (slug) DO NOTHING',
      [p.type, p.slug, p.title, p.summary, p.cover || '', JSON.stringify(p.blocks), ++sort]);

  if (process.env.SEED_DEMO !== 'false') await demo();
  // Created last: if seeding fails part way, the next start runs it again.
  await query("INSERT INTO users (email,name,role,password_hash) VALUES ($1,'Administrator','admin',$2)", [email, await hashPassword(password)]);
}

// Runs once: adds the Products section and longer service pages without overwriting edits.
async function addCatalog() {
  if (await one("SELECT 1 AS x FROM settings WHERE key='_catalog'")) return;
  for (const [i, p] of PRODUCTS.entries()) {
    if (p.blocks) await query("INSERT INTO pages (type,slug,title,summary,cover,blocks,sort) VALUES ('product',$1,$2,$3,$4,$5,$6) ON CONFLICT (slug) DO NOTHING",
      [p.slug, p.title, p.summary, p.cover, JSON.stringify(p.blocks), i + 1]);
    else {
      const page = await one("SELECT id, blocks FROM pages WHERE slug=$1 AND type='page'", [p.slug]);
      if (page) await query("UPDATE pages SET type='product', title=$1, sort=$2, blocks=$3, updated_at=now() WHERE id=$4",
        [p.title, i + 1, JSON.stringify([...page.blocks, ...p.extra]), page.id]);
    }
  }
  for (const [slug, [why, faq]] of Object.entries(SERVICE_MORE)) {
    const page = await one("SELECT id, blocks FROM pages WHERE slug=$1 AND type='service'", [slug]);
    if (!page || page.blocks.some((b) => b.type === 'faq')) continue;
    const blocks = [...page.blocks];
    const at = blocks.at(-1)?.type === 'cta' ? blocks.length - 1 : blocks.length;
    blocks.splice(at, 0, { type: 'faq', heading: 'Common questions', items: faq.map(([title, text]) => ({ title, text })) });
    blocks.splice(Math.min(1, at), 0, { type: 'text', heading: 'Why it matters', text: why });
    await query('UPDATE pages SET blocks=$1, updated_at=now() WHERE id=$2', [JSON.stringify(blocks), page.id]);
  }
  const { value: site } = await one("SELECT value FROM settings WHERE key='site'");
  const menu = (site.menu || []).filter((m) => m.link !== '/hrms');
  if (!menu.some((m) => m.link === '/products')) menu.splice(Math.min(1, menu.length), 0, { label: 'Products', link: '/products' });
  await query("UPDATE settings SET value=$1 WHERE key='site'", [JSON.stringify({ ...site, menu, googleVerification: site.googleVerification || '' })]);
  const { value: home } = await one("SELECT value FROM settings WHERE key='home'");
  await query("UPDATE settings SET value=$1 WHERE key='home'", [JSON.stringify({ productsTitle: 'Our products', seoTitle: '', seoDescription: '', ...home })]);
  await query("INSERT INTO settings VALUES ('_catalog','1')");
}

// Runs once: the grouped header menu and its pages. A menu you have changed yourself is kept.
async function addHeaderMenu() {
  if (await one("SELECT 1 AS x FROM settings WHERE key='_menu'")) return;
  for (const [i, p] of SITE_PAGES.entries())
    await query("INSERT INTO pages (type,slug,title,summary,cover,blocks,sort) VALUES ('page',$1,$2,$3,$4,$5,$6) ON CONFLICT (slug) DO NOTHING",
      [p.slug, p.title, p.summary, p.cover, JSON.stringify(p.blocks), 20 + i]);
  const { value: site } = await one("SELECT value FROM settings WHERE key='site'");
  const standard = (site.menu || []).map((m) => m.label).join() === 'About,Products,Services,Projects,Training,Blog,Contact';
  const menu = standard ? MENU : (site.menu || []).map((m) => ({ children: [], ...m }));
  await query("UPDATE settings SET value=$1 WHERE key='site'", [JSON.stringify({ ...site, menu, demoButton: 'Request Demo' })]);
  await query("INSERT INTO settings VALUES ('_menu','1')");
}

// Runs once: product pages (and sample rows) for recruitment, performance, expenses and timesheets.
async function addModules() {
  if (await one("SELECT 1 AS x FROM settings WHERE key='_modules'")) return;
  for (const [i, p] of MODULE_PRODUCTS.entries())
    await query("INSERT INTO pages (type,slug,title,summary,cover,blocks,sort) VALUES ('product',$1,$2,$3,$4,$5,$6) ON CONFLICT (slug) DO NOTHING",
      [p.slug, p.title, p.summary, p.cover, JSON.stringify(p.blocks), 6 + i]);
  const pricing = await one("SELECT id, blocks FROM pages WHERE slug='pricing'");
  const growth = pricing?.blocks.find((b) => b.type === 'plans')?.items.find((x) => x.title === 'Growth');
  if (growth && !growth.text.includes('Timesheets')) {
    growth.text += '\nExpenses and Timesheets\nRecruitment and performance';
    await query('UPDATE pages SET blocks=$1, updated_at=now() WHERE id=$2', [JSON.stringify(pricing.blocks), pricing.id]);
  }
  await moduleDemo();
  await query("INSERT INTO settings VALUES ('_modules','1')");
}

// Samples go only into a database that still has the sample employees.
async function moduleDemo() {
  if (process.env.SEED_DEMO === 'false' || (await one('SELECT 1 AS x FROM jobs LIMIT 1'))) return;
  const ids = (await query("SELECT id FROM employees WHERE email LIKE '%@example.com' ORDER BY id")).map((r) => r.id);
  if (ids.length < 4) return;
  const d = today();
  const off = (n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
  await insert('expenses', 'employee_id,spent_on,category,amount,description,status', [
    [ids[0], off(-3), 'Travel', 850, 'Client visit', 'Pending'], [ids[1], off(-8), 'Supplies', 1200, 'Design assets', 'Approved'], [ids[3], off(-15), 'Food', 640, 'Team lunch', 'Paid']]);
  const project = (await one('SELECT id FROM projects ORDER BY id LIMIT 1'))?.id ?? null;
  await insert('timesheets', 'employee_id,work_date,project_id,hours,description,status', [
    [ids[0], off(-1), project, 7.5, 'Lead pipeline screen', 'Pending'], [ids[3], off(-1), project, 6, 'Wireframes', 'Approved'], [ids[2], off(-2), null, 4, 'Keyword audit', 'Approved']]);
  for (const [title, department, openings] of [['Frontend developer', 'Engineering', 2], ['Digital marketing executive', 'Marketing', 1]])
    await query("INSERT INTO jobs (title,department,openings,posted_on) VALUES ($1,$2,$3,$4)", [title, department, openings, off(-12)]);
  const jobs = (await query('SELECT id FROM jobs ORDER BY id')).map((r) => r.id);
  await insert('candidates', 'name,job_id,stage,interview_date', [
    ['Sample Candidate A', jobs[0], 'Interview', off(3)], ['Sample Candidate B', jobs[0], 'Screening', null], ['Sample Candidate C', jobs[1], 'Offer', off(-4)]]);
  await insert('reviews', 'employee_id,period,goal,progress,rating,status', [
    [ids[0], 'Q4 2026', 'Ship the sales pipeline screen', 70, null, 'Goal set'], [ids[2], 'Q4 2026', 'Fix indexing issues on client sites', 100, '4', 'Reviewed'], [ids[4] ?? ids[1], 'Q4 2026', 'Follow up every lead within a day', 55, null, 'Self review']]);
}

// Runs once: an overview and benefits on each product page, and an explanation for every screenshot.
async function addDetails() {
  if (await one("SELECT 1 AS x FROM settings WHERE key='_details'")) return;
  for (const page of await query('SELECT id, type, slug, title, blocks FROM pages')) {
    let blocks = page.blocks.map((b) => (b.type !== 'gallery' ? b : { ...b, images: (b.images || []).map((i) => {
      const [title, text] = SCREENS[i.url] || [i.caption || '', ''];
      return { ...i, caption: SCREENS[i.url] ? title : i.caption, text: i.text || text };
    }) }));
    const about = page.type === 'product' && ABOUT[page.slug];
    if (about && !blocks.some((b) => b.heading === `About ${page.title}`)) {
      const [overview, gains] = about;
      const screens = blocks.filter((b) => b.type === 'gallery');
      blocks = [{ type: 'text', heading: `About ${page.title}`, text: overview },
        { type: 'features', heading: 'What you gain', items: gains.map(([title, text]) => ({ title, text })) },
        ...screens, ...blocks.filter((b) => b.type !== 'gallery')];
    }
    await query('UPDATE pages SET blocks=$1, updated_at=now() WHERE id=$2', [JSON.stringify(blocks), page.id]);
  }
  await query("INSERT INTO settings VALUES ('_details','1')");
}

// Runs once: the optional company name beside the logo and the footer's social media links.
async function addBrandLine() {
  if (await one("SELECT 1 AS x FROM settings WHERE key='_brand'")) return;
  const { value: site } = await one("SELECT value FROM settings WHERE key='site'");
  const social = ['Facebook', 'Instagram', 'LinkedIn', 'X', 'YouTube'].map((label) => ({ label, link: '' }));
  const digits = String(site.phone || '').replace(/\D/g, '');
  social.push({ label: 'WhatsApp', link: digits ? `https://wa.me/${digits}` : '' });
  await query("UPDATE settings SET value=$1 WHERE key='site'", [JSON.stringify({ companyLine: '', social, ...site })]);
  await query("INSERT INTO settings VALUES ('_brand','1')");
}

async function insert(table, cols, rows) {
  for (const r of rows) await query(`INSERT INTO ${table} (${cols}) VALUES (${r.map((_, i) => `$${i + 1}`)}) ON CONFLICT DO NOTHING`, r);
}

// Sample records so the portal is not empty. All names are made up.
async function demo() {
  if (await one('SELECT 1 AS x FROM employees LIMIT 1')) return;
  const d = today();
  const off = (n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
  await insert('employees', 'code,name,email,department,designation,joining_date,monthly_salary', [
    ['WS001', 'Sample Developer', 'developer@example.com', 'Engineering', 'Full-stack developer', '2024-04-01', 65000],
    ['WS002', 'Sample Marketer', 'marketer@example.com', 'Marketing', 'Digital marketing lead', '2024-07-15', 52000],
    ['WS003', 'Sample SEO Analyst', 'seo@example.com', 'Marketing', 'SEO analyst', '2025-01-10', 42000],
    ['WS004', 'Sample Designer', 'designer@example.com', 'Design', 'UI/UX designer', '2025-03-03', 48000],
    ['WS005', 'Sample Sales Executive', 'sales@example.com', 'Sales', 'Sales executive', '2025-06-20', 38000],
  ]);
  const ids = (await query('SELECT id FROM employees ORDER BY id')).map((r) => r.id);
  for (const id of ids.slice(0, 4)) await query("INSERT INTO attendance (employee_id,day,check_in,status) VALUES ($1,$2,now(),'Present') ON CONFLICT DO NOTHING", [id, d]);
  await insert('leaves', 'employee_id,type,from_date,to_date,reason,status', [
    [ids[1], 'Casual', off(5), off(6), 'Family function', 'Pending'], [ids[3], 'Sick', off(-9), off(-9), 'Fever', 'Approved']]);
  await insert('holidays', 'day,name', [['2026-12-25', 'Christmas'], ['2027-01-14', 'Sankranti'], ['2027-01-26', 'Republic Day']]);
  await insert('leads', 'name,company,service,source,stage,value,follow_up', [
    ['Sample Contact A', 'Example Pharma', 'HRMS', 'Referral', 'Proposal', 240000, off(2)],
    ['Sample Contact B', 'Example Retail', 'SEO', 'Website', 'New', 45000, off(1)],
    ['Sample Contact C', 'Example Foods', 'Digital marketing', 'LinkedIn', 'Negotiation', 90000, off(4)],
    ['Sample Contact D', 'Example Labs', 'Software', 'Website', 'Won', 310000, null],
    ['Sample Contact E', 'Example Logistics', 'Website', 'Cold call', 'Contacted', 75000, off(6)]]);
  await insert('projects', 'name,client,category,status,progress,due_date,budget', [
    ['Sales tracking platform', 'Example Labs', 'Software', 'In progress', 68, off(30), 310000],
    ['Corporate website redesign', 'Example Foods', 'Website', 'Testing', 90, off(8), 85000],
    ['HRMS rollout', 'Example Pharma', 'HRMS', 'Planning', 15, off(75), 240000],
    ['SEO growth plan', 'Example Retail', 'SEO', 'In progress', 45, off(60), 45000]]);
  const pr = (await query('SELECT id FROM projects ORDER BY id')).map((r) => r.id);
  await insert('tasks', 'title,project_id,employee_id,priority,status,due_date', [
    ['Build lead pipeline screen', pr[0], ids[0], 'High', 'Doing', off(3)], ['Test contact form', pr[1], ids[0], 'Medium', 'Review', off(1)],
    ['Prepare HRMS wireframes', pr[2], ids[3], 'Medium', 'To do', off(10)], ['Keyword audit', pr[3], ids[2], 'High', 'Doing', off(2)]]);
  await insert('campaigns', 'name,client,channel,status,budget,spend,clicks,leads_generated,start_date', [
    ['Festive offer', 'Example Retail', 'Meta Ads', 'Running', 30000, 18400, 2140, 63, off(-20)],
    ['B2B search', 'Example Labs', 'Google Ads', 'Running', 50000, 27900, 1310, 41, off(-35)],
    ['Product newsletter', 'Example Foods', 'Email', 'Draft', 5000, 0, 0, 0, off(5)]]);
  await insert('seo_keywords', 'website,keyword,position,previous_position,search_volume,checked_on', [
    ['example.com', 'hrms software hyderabad', 7, 14, 480, d], ['example.com', 'sales tracking app', 11, 19, 720, d],
    ['example.org', 'web development company', 18, 16, 2900, d], ['example.org', 'coa msds portal', 3, 5, 90, d]]);
  await insert('client_sites', 'client,url,hosting,status,domain_expiry,ssl_expiry', [
    ['Example Foods', 'https://example.com', 'Cloud VPS', 'Live', off(200), off(40)],
    ['Example Retail', 'https://example.org', 'Shared', 'Maintenance', off(25), off(60)]]);
}
