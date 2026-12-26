# Whatsoft platform

Public website, website admin panel and business portal (HRMS, sales, projects, marketing, SEO) in one app.
React 19 + Vite, Node.js (Express 5), PostgreSQL.

## Run

```powershell
npm install
npm run dev
```

Website: http://localhost:4000 · Portal and admin: http://localhost:4000/portal

The first start creates an admin login in `data/first-login.txt`. Sign in, change the password, delete the file.

Without `DATABASE_URL` the app uses an embedded PostgreSQL stored in `./data` (for development; one process only).

## Production

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to a PostgreSQL server, set `SEED_DEMO=false`, set `ADMIN_EMAIL`.
3. Set `TRUST_PROXY=1` and `SITE_URL=https://your-domain` when behind an HTTPS proxy. HTTPS is required.
4. `npm run build`, then `npm start`.
5. Back up the database and the `uploads` folder.

## Editing the website (admin role)

- **Website pages**: add, edit, reorder, publish pages, services, projects, training and blog posts; sections and screenshots; SEO title and description.
- **Website settings**: home hero, hero image, journey, product tour, stats, logo, colours, menu, contact details.
- **Images and GIFs**: upload PNG, JPG, GIF, WEBP, MP4.

## Roles

| Role | Access |
|---|---|
| admin | Everything, including website editing and users |
| hr | Employees, attendance, leave, payroll, holidays |
| manager | Team data, sales, projects, tasks; approves leave |
| sales | Leads, marketing, SEO; own attendance, leave, payslips |
| employee | Own attendance, leave, payslips, tasks |

A user needs a **linked employee** to check in, apply for leave or see payslips.

## Before going live

- **Payroll is simplified** (PF estimated as 12% of a 50% basic, flat PT 200). It does not file PF, ESI, PT or TDS. Have an accountant define the rules first.
- **Home page**: hero image, floating cards, journey steps and product tour are all editable in Website settings.
- **Cover photos** are loaded from Unsplash. Upload your own copies if you prefer them hosted with the site. The logo is `public/logo.png`.
- **Screenshots** in `public/shots` show sample data. COA/MSDS portal and training pages have none yet.
- **Figures** such as "25+ projects" come from your current site. Check they are accurate.
- **Redis** is not used. Sessions live in PostgreSQL; the login limiter is in memory. Add Redis only if you run several servers.
- Not included: email notifications, two-factor login, password reset by email, biometric/GPS attendance.

## Checks

```powershell
npm test
```

## Your own domain and Google Search Console

1. Deploy the site on the domain. Set `SITE_URL=https://yourdomain.com` in `.env` (without it, the address of each request is used). Behind nginx or a similar proxy also set `TRUST_PROXY=1`.
2. In Google Search Console add the property. For the "URL prefix" type choose the **HTML tag** method, copy the tag, paste it in Portal → Website settings → Brand, colour and menu → Google Search Console verification, save, then press Verify. (The "Domain" type is verified with a DNS record at your domain provider instead.)
3. Under Sitemaps submit `sitemap.xml`.

The server provides `sitemap.xml`, `robots.txt`, canonical addresses, page titles and descriptions, sharing tags, structured data and a 404 status for missing pages. Indexing and ranking are decided by Google and take time.

## Products and Services menus

Each published page of type `product` or `service` appears in that menu automatically. Order is set by the page's Order number.
