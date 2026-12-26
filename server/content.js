// Starting content. After the first run, everything here is edited from the admin panel.
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;
const shot = (name, caption) => ({ url: `/shots/${name}.jpg`, caption });
const text = (heading, body) => ({ type: 'text', heading, text: body });
const features = (heading, list) => ({ type: 'features', heading, items: list.map(([title, t]) => ({ title, text: t })) });
const steps = (heading, list) => ({ type: 'steps', heading, items: list.map(([title, t]) => ({ title, text: t })) });
const gallery = (heading, images) => ({ type: 'gallery', heading, images });
const cta = { type: 'cta', heading: 'Have a project in mind?', text: 'Tell us what you need and we will plan the right solution.', button: 'Start a project', link: '/contact' };

const process_ = steps('How we deliver', [
  ['Discover', 'We study your workflow, users and goals.'], ['Design', 'Screens and journeys you approve before code.'],
  ['Build', 'Short iterations with working demos.'], ['Support', 'Launch, monitoring and improvements.']]);

const page = (type, slug, title, summary, cover, blocks) => ({ type, slug, title, summary, cover, blocks: [...blocks, cta] });
const service = (slug, title, summary, cover, about, list, shots) => page('service', slug, title, summary, cover,
  [text('About this service', about), features('What you get', list), gallery('Screenshots', shots), process_]);
const project = (slug, title, summary, cover, about, list, shots) => page('project', slug, title, summary, cover,
  [text('About the project', about), features('Key features', list), gallery('Screenshots', shots)]);

const COVERS = {"about":"photo-1524758631624-e2822e304c36","hrms":"photo-1517245386807-bb43f82c33c4","web-development":"photo-1498050108023-c5249f4df085","digital-marketing":"photo-1611162617213-7d7a39e9b1d7","sales-tracking":"photo-1454165804606-c3d57bc86b40","custom-software":"photo-1517694712202-14dd9538aa97","support":"photo-1573164713714-d95e436ab8d6","admin-dashboard":"photo-1531482615713-2afd69097998","hrms-portal":"photo-1521737711867-e3b97375f902"};

const pages = [
  page('page', 'about', 'Technology built around your business goals', 'Whatsoft designs practical digital products for businesses, startups and growing teams.', img('photo-1522071820081-009f0129c71c'), [
    text('Who we are', 'Whatsoft is a software solutions company. We combine clean design, dependable code and real business understanding. From a company website to a sales-tracking system, HRMS portal, admin dashboard or AI tool, we build solutions that are secure, modern and easy to manage.'),
    features('What we stand for', [['Business first', 'Technology that solves useful, measurable problems.'], ['Modern stack', 'React, Node.js and PostgreSQL with a scalable architecture.'], ['Clear process', 'Planning, design, development, testing, deployment and support.'], ['Long-term support', 'We keep improving your product after launch.']]),
    gallery('Inside our platform', [shot('dashboard', 'Business dashboard'), shot('leads', 'Sales pipeline')]), process_]),
  page('page', 'hrms', 'One portal for your whole employee lifecycle', 'Employees, attendance, leave, payroll and holidays in a role-based HRMS portal.', img('photo-1551434678-e076c223a692'), [
    text('About the HRMS portal', 'A single sign-in for HR, managers and employees. Employees check in, apply for leave and view payslips. HR maintains records, approves requests and runs monthly payroll. Each role sees only what it should. Statutory compliance filing is configured per client and is not included out of the box.'),
    features('Modules', [['Employee records', 'Profiles, departments, designations and status.'], ['Attendance', 'One-click check-in and check-out.'], ['Leave', 'Apply, approve and track.'], ['Payroll', 'Monthly run with printable payslips.'], ['Holidays', 'Company calendar.'], ['Tasks', 'Assign and follow work.']]),
    gallery('Screenshots', [shot('dashboard', 'Dashboard'), shot('employees', 'Employee records'), shot('attendance', 'Attendance'), shot('payslips', 'Payslips')])]),
  service('web-development', 'Website development', 'Fast, responsive company websites, portals and e-commerce.', img('photo-1461749280684-dccba630e2f6'),
    'We design and build websites that load fast, work on every screen and can be edited by your own team from an admin panel.',
    [['Responsive design', 'Phone, tablet and desktop.'], ['Admin panel', 'Change pages, images and menus without a developer.'], ['Secure hosting', 'HTTPS, backups and monitoring.']], [shot('content', 'Page editor'), shot('dashboard', 'Admin dashboard')]),
  service('digital-marketing', 'Digital marketing', 'Campaigns across search, social and email with clear reporting.', img('photo-1460925895917-afdab827c52f'),
    'We plan and run campaigns, then report spend, clicks and leads in one place so you can see what is working.',
    [['Paid ads', 'Google, Meta and LinkedIn.'], ['Content and email', 'Newsletters and social calendars.'], ['Reporting', 'Budget, spend and leads per campaign.']], [shot('campaigns', 'Campaign tracker')]),
  service('seo', 'Search engine optimisation', 'Technical fixes, content and keyword tracking to improve rankings.', img('photo-1432888622747-4eb9a8efeb07'),
    'We audit your site, fix technical issues, improve content and track keyword positions over time. No one can guarantee a specific rank; we report honestly on movement.',
    [['Technical audit', 'Speed, indexing and structure.'], ['On-page', 'Titles, descriptions and content.'], ['Rank tracking', 'Current and previous position per keyword.']], [shot('seo', 'Keyword tracking')]),
  service('sales-tracking', 'Sales tracking and CRM', 'Lead management, follow-ups, pipeline value and reports.', img('photo-1551288049-bebda4e38f71'),
    'Capture leads from your website, assign follow-ups and watch each deal move from New to Won.',
    [['Lead capture', 'Website enquiries arrive automatically.'], ['Pipeline', 'Stages, values and follow-up dates.'], ['Dashboard', 'Open pipeline and won revenue.']], [shot('leads', 'Sales leads'), shot('dashboard', 'Dashboard')]),
  service('custom-software', 'Custom software', 'Business software designed around your real workflow.', img('photo-1555066931-4365d14bab8c'),
    'When spreadsheets stop working, we build a system that matches how your team actually operates.',
    [['Role-based access', 'Everyone sees only their part.'], ['Reports', 'The numbers you need, when you need them.'], ['Integrations', 'Connect the tools you already use.']], [shot('projects', 'Project tracker'), shot('tasks', 'Tasks')]),
  service('ai-solutions', 'AI solutions', 'Assistants and automation for everyday business work.', img('photo-1677442136019-21780ecad995'),
    'We add AI where it saves real time: answering common questions, sorting enquiries and drafting reports, with a person in control of important decisions.',
    [['Assistants', 'Answer visitors and staff.'], ['Automation', 'Approvals and repetitive tasks.'], ['Insights', 'Summaries from your data.']], [shot('dashboard', 'Operations dashboard')]),
  service('support', 'Support and maintenance', 'Fixes, updates, security patches and monitoring.', img('photo-1521737604893-d14cc237f11d'),
    'We look after your websites and software: renewals, security updates, backups and improvements.',
    [['Renewal tracking', 'Domain and SSL expiry dates.'], ['Security', 'Patching and access reviews.'], ['Improvements', 'Small changes handled quickly.']], [shot('sites', 'Client website register')]),
  project('sales-tracking-system', 'Sales tracking system', 'A central platform for leads, follow-ups and growth reports.', img('photo-1551288049-bebda4e38f71'),
    'Sales teams record every lead, follow-up and deal value in one place. Managers see the pipeline without chasing updates. Stack: React, Node.js, PostgreSQL.',
    [['Pipeline stages', 'New to Won or Lost.'], ['Follow-ups', 'Dates on every lead.'], ['Website capture', 'Enquiries become leads.']], [shot('leads', 'Lead list'), shot('dashboard', 'Pipeline overview')]),
  project('coa-msds-portal', 'COA and MSDS portal', 'Document search and download for the chemical industry.', img('photo-1532187863486-abf9dbad1b69'),
    'A secure document portal where customers search by product details and download COA and MSDS files. Stack: Java, MySQL, Tomcat.',
    [['Product search', 'Find documents quickly.'], ['Secure upload', 'Controlled by staff.'], ['Download', 'Customers self-serve.']], []),
  project('admin-dashboard', 'Admin management dashboard', 'Role-based management of content, users, tasks and reports.', img('photo-1460925895917-afdab827c52f'),
    'One dashboard to manage website content, media, users and business data.',
    [['Content editor', 'Every public page is editable.'], ['Users and roles', 'Admin, HR, manager, sales, employee.'], ['Audit log', 'Who changed what, and when.']], [shot('content', 'Content editor'), shot('dashboard', 'Dashboard')]),
  project('hrms-portal', 'HRMS portal', 'Attendance, leave, payroll and employee records.', img('photo-1551434678-e076c223a692'),
    'A self-service HR portal for growing companies.',
    [['Self service', 'Check in and apply for leave.'], ['Approvals', 'Managers and HR decide.'], ['Payslips', 'Monthly run and print.']], [shot('employees', 'Employees'), shot('attendance', 'Attendance'), shot('payslips', 'Payslips')]),
  ...[['react-frontend', 'React.js frontend development', 'Online / Offline. Beginner to advanced.', 'photo-1633356122544-f134324a6cee', 'Components, hooks, routing, API calls and deployment with hands-on exercises.'],
    ['node-backend', 'Node.js and Express backend', 'Online. Intermediate.', 'photo-1515879218367-8466d910aaa4', 'REST APIs, authentication, validation and working with databases.'],
    ['database-design', 'Database design', 'Online / Offline. Beginner.', 'photo-1544383835-bda2bc66a55d', 'Tables, relationships, constraints, indexes and everyday SQL.']]
    .map(([s, t, sum, i, body]) => page('training', s, t, sum, img(i), [text('About this session', body + ' Contact us for the next batch date.'), gallery('Screenshots', [])])),
  page('post', 'custom-software-helps-businesses', 'How custom software helps businesses work smarter', 'The right system simplifies daily operations and reduces manual work.', img('photo-1498050108023-c5249f4df085'),
    [text('Start with the workflow', 'List the steps your team repeats every day. Those repeated, error-prone steps are where software pays back first. Build a small version, use it for a few weeks, then expand.')]),
  page('post', 'ai-in-your-workflow', 'Practical ways to use AI in your business workflow', 'From customer support to reporting.', img('photo-1677442136019-21780ecad995'),
    [text('Keep a person in the loop', 'Use AI to draft, sort and summarise. Keep approvals, payments and anything sensitive with a person, and measure the time actually saved.')]),
  page('post', 'react-node-postgresql', 'Why React, Node.js and PostgreSQL are a strong stack', 'A practical overview of a scalable technology stack.', img('photo-1555066931-4365d14bab8c'),
    [text('One language, solid data', 'React and Node.js let one team work in JavaScript end to end. PostgreSQL enforces your data rules and scales a long way before you need anything more exotic.')]),
];

export const content = {
  pages: pages.map((p) => (COVERS[p.slug] ? { ...p, cover: img(COVERS[p.slug]) } : p)),
  settings: {
    site: {
      brand: 'Whatsoft', tagline: 'Software, websites and growth for modern businesses.',
      logo: '/logo.png',
      email: 'itbritiscientific@gmail.com', phone: '+91 8341024771',
      address: 'Briti Scientific Private Limited, Plot No.78/B/13, SY-79, Phase-VI, Jeedimetla, Hyderabad, Telangana - 500055, India',
      logoWidth: '160',
      accentColor: '#7C3AED',
      menu: [{ label: 'About', link: '/about' }, { label: 'Services', link: '/services' }, { label: 'HRMS', link: '/hrms' }, { label: 'Projects', link: '/projects' }, { label: 'Training', link: '/training' }, { label: 'Blog', link: '/blog' }, { label: 'Contact', link: '/contact' }],
    },
    home: {
      eyebrow: 'Software studio for growing businesses',
      title1: 'Your idea,', title2: 'shipped and', highlight: 'growing.',
      tagline: 'We build your website and software, run your HR and sales on one portal, and help customers find you.',
      buttonText: 'Start a project', buttonLink: '/contact', secondText: 'See our work', secondLink: '/projects',
      heroImage: img('photo-1522071820081-009f0129c71c'), heroScreen: '/shots/dashboard.jpg',
      floaters: [{ title: 'New enquiry', text: 'Captured as a sales lead' }, { title: 'Leave approved', text: 'HRMS, one click' }, { title: 'Keyword moved up', text: 'SEO tracking' }],
      stats: [{ value: '25+', label: 'Projects delivered' }, { value: '10+', label: 'Technologies used' }],
      technologies: ['Websites', 'HRMS', 'Sales CRM', 'SEO', 'Digital Marketing', 'Custom Software', 'AI Tools', 'Support'],
      servicesTitle: 'Everything a young company needs, in one team',
      journeyTitle: 'From first sketch to first hundred customers',
      journey: [{ title: 'Launch', text: 'A fast website and a first version of your product that real users can try.', url: img('photo-1531403009284-440f080d1e12') }, { title: 'Organise', text: 'Put people, leads and projects in one portal before spreadsheets take over.', url: img('photo-1552664730-d307ca884978') }, { title: 'Grow', text: 'Search, social and campaigns, with every enquiry tracked to a result.', url: img('photo-1553877522-43269d4ea984') }],
      galleryTitle: 'Made for teams like yours',
      photos: [{ url: img('photo-1519389950473-47ba0277781c'), caption: 'Building together' }, { url: img('photo-1542744173-8e7e53415bb0'), caption: 'Planning sessions' }, { url: img('photo-1507238691740-187a5b1d37b8'), caption: 'Design' }, { url: img('photo-1587620962725-abab7fe55159'), caption: 'Development' }, { url: img('photo-1600880292203-757bb62b4baf'), caption: 'Launch day' }, { url: img('photo-1556761175-5973dc0f32e7'), caption: 'Support' }],
      tourTitle: 'One login. Your whole company.',
      tour: [{ title: 'Dashboard', text: 'People, pipeline and projects at a glance.', url: '/shots/dashboard.jpg' }, { title: 'HRMS', text: 'Employees, attendance, leave and payslips.', url: '/shots/attendance.jpg' }, { title: 'Sales', text: 'Every lead from first hello to won.', url: '/shots/leads.jpg' }, { title: 'Marketing', text: 'Budget, spend and leads per campaign.', url: '/shots/campaigns.jpg' }, { title: 'SEO', text: 'Keyword positions, now and before.', url: '/shots/seo.jpg' }],
    },
  },
};
