// Product pages and the longer service explanations. Added once to the database, then edited in the admin panel.
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;
const shot = (name, caption) => ({ url: `/shots/${name}.jpg`, caption });
const list = (type, heading, rows) => ({ type, heading, items: rows.map(([title, text]) => ({ title, text })) });
const text = (heading, body) => ({ type: 'text', heading, text: body });
const cta = { type: 'cta', heading: 'Want to see it with your own data?', text: 'Tell us how your team works and we will walk you through it.', button: 'Ask for a demo', link: '/contact' };

const product = (slug, title, summary, cover, shots, who, journey, modules, faq) => ({
  slug, title, summary, cover: img(cover),
  blocks: [text('Who it is for', who), list('steps', 'How it works', journey), list('features', 'What is inside', modules),
    { type: 'gallery', heading: 'Screens', images: shots }, list('faq', 'Common questions', faq), cta],
});

// The first one listed appears first in the Products menu.
export const PRODUCTS = [
  product('customer-crm', 'Customer CRM', 'Start with the customer: every enquiry, follow-up and deal in one place.', 'photo-1556761175-5973dc0f32e7',
    [shot('leads', 'Sales leads'), shot('dashboard', 'Pipeline on the dashboard')],
    'Businesses that receive enquiries from a website, calls or referrals and need to stop losing them in chats and spreadsheets.',
    [['Enquiry arrives', 'The website contact form creates a lead automatically.'], ['Follow up', 'Set the next follow-up date and record notes.'], ['Quote', 'Track the deal value through Proposal and Negotiation.'], ['Win', 'Mark it Won and see the revenue on the dashboard.']],
    [['Customer details', 'Name, company, phone, email and the service wanted.'], ['Pipeline stages', 'New, Contacted, Proposal, Negotiation, Won or Lost.'], ['Source tracking', 'Website, referral, LinkedIn, cold call and more.'], ['Export', 'Download the list as CSV.']],
    [['Can I add leads by hand?', 'Yes. Website enquiries arrive on their own, and you can add calls or referrals yourself.'], ['Who can see the leads?', 'Access depends on the role given to each user by the administrator.']]),
  // The existing HRMS page moves under Products and gains these sections.
  { slug: 'hrms', title: 'HRMS portal', extra: [
    text('Who it is for', 'Growing companies that have outgrown attendance sheets and leave requests sent over chat.'),
    list('steps', 'How it works', [['Add people', 'Create employee records and logins.'], ['Daily use', 'Staff check in and apply for leave.'], ['Approve', 'HR or managers decide on requests.'], ['Pay', 'Run the month and print payslips.']]),
    list('faq', 'Common questions', [['Can employees see each other’s payslips?', 'No. Each employee sees only their own.'], ['Does it file PF, ESI or tax returns?', 'No. Statutory filing is configured per client and is not included out of the box.']]),
  ] },
  product('seo-tracker', 'SEO rank tracker', 'Keep a clear record of where each keyword stands, now and before.', 'photo-1432888622747-4eb9a8efeb07',
    [shot('seo', 'Keyword positions')],
    'Teams and agencies who report search progress to owners or clients.',
    [['List keywords', 'Add the searches you want to be found for.'], ['Record positions', 'Enter the current position from Google Search Console.'], ['Compare', 'See movement against the previous check.'], ['Act', 'Decide which pages to improve next.']],
    [['Per website', 'Track several websites separately.'], ['Search volume', 'Note how often each term is searched.'], ['Target page', 'Link each keyword to the page meant to rank.'], ['Export', 'Share the figures as CSV.']],
    [['Does it fetch rankings automatically?', 'Not yet. Positions are entered by your team, for example from Google Search Console.']]),
  product('marketing-tracker', 'Campaign tracker', 'Budget, spend, clicks and leads for every campaign.', 'photo-1460925895917-afdab827c52f',
    [shot('campaigns', 'Campaigns')],
    'Businesses running ads, email or social campaigns who want one honest view of what they cost and what they brought in.',
    [['Plan', 'Create the campaign with a channel and budget.'], ['Run', 'Update spend and clicks as it goes.'], ['Count leads', 'Record how many enquiries it produced.'], ['Decide', 'Continue, change or stop.']],
    [['Channels', 'Google, Meta, LinkedIn, email and others.'], ['Status', 'Draft, running and finished campaigns.'], ['Client', 'Keep each client’s campaigns apart.'], ['Export', 'Download for reporting.']],
    [['Is it connected to ad accounts?', 'Not by default. Figures are entered by your team; connections can be built on request.']]),
  product('website-cms', 'Website and admin panel', 'Change pages, pictures, menus and colour without a developer.', 'photo-1498050108023-c5249f4df085',
    [shot('content', 'Page editor'), shot('dashboard', 'Admin dashboard')],
    'Owners who want a company website they can keep up to date themselves.',
    [['Sign in', 'Open the admin panel.'], ['Edit', 'Change text, images and sections.'], ['Save', 'The website updates immediately.'], ['Get found', 'Sitemap and page titles are prepared for search engines.']],
    [['Page editor', 'Add, reorder and remove sections.'], ['Media library', 'Upload images, GIFs and video.'], ['One-colour theme', 'Pick a colour and the whole site follows.'], ['SEO fields', 'Title and description for every page.']],
    [['Can I use my own domain?', 'Yes. The site builds its sitemap and page addresses from the domain it is served on.']]),
];

// Extra explanation added to each service page: [why it matters, questions and answers].
export const SERVICE_MORE = {
  'web-development': ['Your website is often the first thing a customer checks. A slow or outdated one loses the enquiry before you hear about it. We start from what a visitor needs to find, then design the pages around that, so the site explains what you do and makes contacting you easy.',
    [['How long does it take?', 'It depends on the number of pages and features. We agree a plan and milestones before building.'], ['Can we edit it ourselves?', 'Yes, through the admin panel.'], ['Will it work on phones?', 'Yes. Every page is designed for phone, tablet and desktop.']]],
  'digital-marketing': ['Marketing works when you can see what each rupee brought back. We agree the audience and goal first, choose only the channels that suit them, and report spend next to the enquiries received so budget moves to what performs.',
    [['Which channels do you use?', 'Search, social and email, chosen to fit your customers.'], ['Who pays the ad platforms?', 'This is agreed in your proposal, separately from our service fee.'], ['Can you promise sales?', 'No. We report real results and improve from them.']]],
  seo: ['People search before they buy. SEO makes sure search engines can read your pages, that each page answers a real question and that the site is quick. Results build over months, and we show the movement keyword by keyword.',
    [['How soon will we see changes?', 'Technical fixes can be picked up in weeks; rankings usually take months.'], ['Do you set up Google Search Console?', 'Yes. We verify the domain, submit the sitemap and watch indexing.'], ['Can you guarantee first place?', 'No one can, and you should be wary of anyone who does.']]],
  'sales-tracking': ['Deals are usually lost because nobody followed up. A CRM gives every enquiry a stage and a next date, so the team knows who to call today and managers see the pipeline without asking.',
    [['Do website enquiries come in automatically?', 'Yes, from the contact form.'], ['Can we export our data?', 'Yes, as CSV.'], ['Can it be changed to our process?', 'Yes. Stages and fields can be adjusted during setup.']]],
  'custom-software': ['Ready-made tools make you work their way. When your process is what makes the business different, software built around it removes repeated typing, reduces mistakes and keeps everyone on the same figures.',
    [['Where do we start?', 'With the one task that costs the most time, built as a small first version.'], ['Which technology do you use?', 'React, Node.js and PostgreSQL.'], ['Is it secure?', 'Sign-in, role-based access and an audit log are part of the base.']]],
  'ai-solutions': ['AI is useful for repetitive reading and writing: answering common questions, sorting enquiries and preparing drafts. We begin with one measurable task, keep a person approving anything important and check that it really saves time.',
    [['Will it replace staff?', 'It is meant to remove routine work so people can handle the cases that need judgement.'], ['Is our data safe?', 'We agree what data may be used, and where, before any integration.']]],
  support: ['Software keeps needing care after launch: certificates expire, libraries need patches and businesses change. We keep a register of your domains and renewals and handle fixes before they become downtime.',
    [['What is covered?', 'Fixes, updates, security patches, backups and agreed improvements.'], ['Do you support sites built by others?', 'Usually, after a short review of the code and hosting.']]],
};

// Header menu. "Product" lists the product and service pages by itself; the others use their sub-items.
const item = (label, link, subs = []) => ({ label, link, children: subs.map(([l, to]) => ({ label: l, link: to })) });
export const MENU = [
  item('Product', '/products'),
  item('Pricing', '/pricing', [['Plans', '/pricing'], ['Request a quote', '/contact?demo=1']]),
  item('Customers', '/customers', [['Who we serve', '/customers'], ['Manufacturing', '/manufacturing'], ['IT and software', '/it-companies'], ['Healthcare', '/healthcare'], ['Our projects', '/projects']]),
  item('Partner', '/partners', [['Partner with us', '/partners'], ['Reseller partner', '/reseller-partner'], ['Alliance partner', '/alliance-partner'], ['Referral programme', '/referral-programme']]),
  item('Resources', '/resources', [['Resource centre', '/resources'], ['Blog', '/blog'], ['Training', '/training'], ['HRMS guide', '/hrms-guide'], ['Help and support', '/help']]),
  item('Company', '/about', [['About us', '/about'], ['Careers', '/careers'], ['Contact us', '/contact']]),
];

const info = (slug, title, summary, cover, blocks) => ({ slug, title, summary, cover: img(cover), blocks: [...blocks, { ...cta, heading: 'See it working', button: 'Request a demo', link: '/contact?demo=1' }] });
const audience = (slug, title, summary, cover, who, needs) => info(slug, title, summary, cover, [text('The everyday problem', who), list('features', 'Where the portal helps', needs)]);
const partner = (slug, title, summary, cover, who, gets) => info(slug, title, summary, cover,
  [text('Who it suits', who), list('features', 'What we provide', gets), list('steps', 'How to join', [['Enquire', 'Send us your details.'], ['Discuss', 'We talk about your customers and goals.'], ['Agree', 'Terms are confirmed in writing.'], ['Start', 'Demo access and onboarding.']])]);

export const SITE_PAGES = [
  info('pricing', 'Plans and pricing', 'Choose the size that fits. We confirm the price in writing before any work starts.', 'photo-1454165804606-c3d57bc86b40', [
    { type: 'plans', heading: 'Plans', items: [
      { title: 'Starter', price: 'On request', text: 'Employee records\nAttendance and leave\nHoliday calendar' },
      { title: 'Growth', price: 'On request', text: 'Everything in Starter\nPayroll and payslips\nCustomer CRM\nProjects and tasks' },
      { title: 'Business', price: 'On request', text: 'Everything in Growth\nSEO and campaign trackers\nWebsite and admin panel\nCustom changes' },
    ] },
    list('faq', 'Common questions', [['Why is there no listed price?', 'It depends on the number of users, the modules and any changes you need. We send a written quote.'], ['Can we start small?', 'Yes. You can begin with a few modules and add more later.']])]),
  audience('customers', 'Who we serve', 'Small and growing companies that want their people, sales and website in one place.', 'photo-1600880292203-757bb62b4baf',
    'Records sit in spreadsheets, requests arrive over chat and nobody is sure which copy is current.',
    [['One login', 'HR, sales and delivery in the same portal.'], ['Roles', 'Each person sees only their part.'], ['Grows with you', 'Add modules when you need them.']]),
  audience('manufacturing', 'For manufacturing', 'Keep staff records, attendance and customer follow-ups organised across your units.', 'photo-1532187863486-abf9dbad1b69',
    'Office and plant teams often record attendance and leave in different ways, which makes month end slow.',
    [['Attendance', 'A single record for each day.'], ['Leave', 'Requests and approvals in one place.'], ['Payslips', 'A monthly run with printable slips.']]),
  audience('it-companies', 'For IT and software companies', 'People, projects and pipeline for teams that sell and deliver services.', 'photo-1517694712202-14dd9538aa97',
    'Sales promises, project progress and staff availability are often tracked by different people in different tools.',
    [['Projects', 'Status, progress and due dates.'], ['Tasks', 'Who is doing what.'], ['CRM', 'Deals from enquiry to won.']]),
  audience('healthcare', 'For healthcare', 'Staff attendance, leave and holidays for clinics and care teams.', 'photo-1573164713714-d95e436ab8d6',
    'Cover has to be planned, so leave and attendance need to be visible to the right people in time.',
    [['Attendance', 'Daily check-in and check-out.'], ['Approvals', 'Leave decided by HR or a manager.'], ['Access control', 'Salary details stay private.']]),
  partner('partners', 'Partner with us', 'Sell, build alongside or refer. Pick the way that suits your business.', 'photo-1542744173-8e7e53415bb0',
    'Consultants, resellers, agencies and service providers who already work with growing businesses.',
    [['Product walkthroughs', 'So you can explain it confidently.'], ['Implementation help', 'We support your customer’s setup.'], ['One contact', 'A person to reach for questions.']]),
  partner('reseller-partner', 'Reseller partner', 'Offer the portal to your own customers.', 'photo-1556761175-5973dc0f32e7',
    'IT vendors and consultants who want a product to sell with their services.',
    [['Demo access', 'For your sales conversations.'], ['Training', 'For your team.'], ['Support', 'Help with customer setup.']]),
  partner('alliance-partner', 'Alliance partner', 'Combine your service or software with ours.', 'photo-1552664730-d307ca884978',
    'Companies with a complementary product, such as accounting, devices or compliance services.',
    [['Integration planning', 'We scope what should connect.'], ['Joint delivery', 'Clear ownership on each side.'], ['Shared material', 'Agreed descriptions of the joint offer.']]),
  partner('referral-programme', 'Referral programme', 'Know a business that needs this? Introduce us.', 'photo-1521737604893-d14cc237f11d',
    'Customers, friends and advisers who can make an introduction.',
    [['Simple referral', 'Share the contact with their permission.'], ['Updates', 'We tell you how it went.'], ['Recognition', 'Any reward is agreed with you beforehand.']]),
  info('resources', 'Resource centre', 'Guides, articles, training and help in one place.', 'photo-1507238691740-187a5b1d37b8',
    [list('features', 'Start here', [['Blog', 'Notes on software, design and technology.'], ['Training', 'Sessions for students and teams.'], ['HRMS guide', 'How to move from spreadsheets.'], ['Help and support', 'Answers to common questions.']])]),
  info('hrms-guide', 'Moving from spreadsheets to an HRMS', 'A short, practical order of steps.', 'photo-1551434678-e076c223a692',
    [list('steps', 'The steps', [['Clean the list', 'One row per employee with current details.'], ['Decide roles', 'Who approves leave and who sees salaries.'], ['Start with attendance', 'Use it daily for a few weeks.'], ['Add payroll', 'Compare the first run with your old method before relying on it.']])]),
  info('help', 'Help and support', 'Answers for people using the portal.', 'photo-1573164713714-d95e436ab8d6',
    [list('faq', 'Common questions', [['How do I sign in?', 'Use the Sign in link with the email and password given by your administrator.'], ['I forgot my password', 'Ask your administrator to set a new one.'], ['How do I apply for leave?', 'Open Leave requests in the portal and add a request.'], ['Where are my payslips?', 'Open Payslips in the portal.']])]),
  info('careers', 'Careers', 'Interested in building useful software? Tell us about yourself.', 'photo-1522071820081-009f0129c71c',
    [text('How to apply', 'Send your profile through the contact page and say which role interests you: development, design, marketing or support.')]),
];

const approvals = 'Who approves?';
export const MODULE_PRODUCTS = [
  product('recruitment', 'Recruitment', 'Openings and candidates from application to joining.', 'photo-1552664730-d307ca884978', [shot('candidates', 'Candidates'), shot('jobs', 'Job openings')],
    'Teams that hire regularly and want to know where every applicant stands.',
    [['Open a role', 'Record the title, department and number of openings.'], ['Add candidates', 'Link each person to a role.'], ['Move stages', 'Applied, screening, interview, offer, hired.'], ['Join', 'Create the employee record when they start.']],
    [['Openings', 'Open, on hold or closed.'], ['Stages', 'A clear status for every candidate.'], ['Interview dates', 'Kept with the candidate.'], ['Export', 'Download as CSV.']],
    [['Do applicants apply from the website?', 'Not yet. Your team adds candidates in the portal.']]),
  product('performance', 'Performance', 'Goals, progress and review ratings for each person.', 'photo-1542744173-8e7e53415bb0', [shot('reviews', 'Performance reviews')],
    'Managers who want reviews based on goals agreed at the start of the period.',
    [['Set goals', 'Agree what matters for the period.'], ['Track', 'Update progress.'], ['Review', 'Add a rating and comments.'], ['Share', 'The employee sees their own record.']],
    [['Goals', 'One record per goal.'], ['Progress', 'As a percentage.'], ['Rating', 'From 1 to 5.'], ['Privacy', 'Employees see only their own.']],
    [['Can someone rate themselves?', 'No. Only an administrator can change their own review record.']]),
  product('expenses', 'Expense claims', 'Claim, approve and mark expenses as paid.', 'photo-1454165804606-c3d57bc86b40', [shot('expenses', 'Expense claims')],
    'Companies where staff spend on travel, supplies or client visits and claim it back.',
    [['Claim', 'The employee enters date, category and amount.'], ['Check', 'HR or a manager reviews it.'], ['Decide', 'Approve or reject.'], ['Pay', 'Mark it paid once settled.']],
    [['Categories', 'Travel, food, supplies and more.'], ['Status', 'Pending, approved, rejected or paid.'], ['Own claims', 'Employees see only theirs.'], ['Export', 'CSV for accounts.']],
    [[approvals, 'HR, a manager or an administrator. Nobody but an administrator can approve their own claim.'], ['Does it pay the money?', 'No. It records the claim; payment happens in your bank or accounts system.']]),
  product('timesheets', 'Timesheets', 'Hours worked by day and project.', 'photo-1507238691740-187a5b1d37b8', [shot('timesheets', 'Timesheets')],
    'Service teams that need to know where the hours go.',
    [['Log', 'Enter hours against a project.'], ['Submit', 'It starts as pending.'], ['Approve', 'A manager confirms.'], ['Report', 'Export for billing or review.']],
    [['Project link', 'Hours tied to client work.'], ['Daily entries', 'Up to 24 hours per entry.'], ['Approval', 'Pending, approved or rejected.'], ['Export', 'Download as CSV.']],
    [[approvals, 'HR, a manager or an administrator.']]),
];
