// Longer product descriptions and an explanation for every screen. Added once, then edited in the admin panel.
// Each product: [overview, [benefit title, explanation] x 4]
export const ABOUT = {
  'customer-crm': ['Customer CRM keeps every person who has shown interest in your business in one list, from the first message to the signed deal. Enquiries sent through your website arrive on their own, and your team adds the ones that come by phone, referral or in person.\n\nEach record shows who the customer is, what they want, how much the deal is worth, which stage it has reached and when to contact them next. Anyone with access can see the current position without asking a colleague.', [
    ['No forgotten enquiries', 'Every lead has a stage and a follow-up date, so a promising customer does not disappear into a chat history.'],
    ['A clear view of money in hand', 'The dashboard adds up the value of open deals and won work, which helps you plan the coming weeks.'],
    ['Know what brings customers', 'Recording the source of each lead shows whether your website, referrals or calls are doing the work.'],
    ['Easy handover', 'Notes stay with the customer, so another person can continue the conversation.']]],
  hrms: ['The HRMS portal brings your everyday people work into one place: employee records, attendance, leave, holidays and payslips. Staff use it for their own requests, while HR and managers approve and maintain the records.\n\nAccess follows the role of each person. Employees see their own attendance and payslips, and salary details are kept from those who should not see them.', [
    ['One record per person', 'Department, designation, joining date and status are kept together and stay current.'],
    ['Fewer messages to HR', 'Staff check in, apply for leave and open payslips themselves.'],
    ['Simpler month end', 'Run payroll for the month and print payslips. Deductions are a simplified calculation to be configured for your business.'],
    ['Clear approvals', 'Each leave request shows whether it is pending, approved or rejected.']]],
  'seo-tracker': ['The SEO rank tracker is a simple register of the searches you want to be found for. For each keyword you note the website, the current position, the previous one, how often it is searched and the page meant to rank.\n\nIt turns a monthly check into a record you can compare, so you can show what moved and decide what to work on next.', [
    ['Progress you can show', 'Current and previous positions sit side by side.'],
    ['Focus on what matters', 'Search volume helps you pick the keywords worth the effort.'],
    ['Several websites together', 'Keep each client or brand separate in one screen.'],
    ['Ready for reports', 'Export the table as CSV for a client or manager.']]],
  'marketing-tracker': ['The campaign tracker gathers your advertising, email and social campaigns in one table with their budget, spend, clicks and leads.\n\nBecause each campaign has a status and dates, you can see what is running today, what has finished and what it cost to get an enquiry.', [
    ['Spend next to results', 'See money spent beside the leads it produced.'],
    ['Stop waste early', 'A campaign that spends without bringing enquiries is easy to spot.'],
    ['Organised by client', 'Agencies can keep every client’s work apart.'],
    ['History that stays', 'Finished campaigns remain available when you plan the next one.']]],
  'website-cms': ['The website and admin panel let you run your company website yourself. Pages are built from simple sections such as text, features, pictures, questions and buttons, which you can add, reorder or remove.\n\nYou can also change the logo, menu and theme colour. Saved changes appear on the website straight away.', [
    ['No waiting for small changes', 'Update text, pictures and prices yourself.'],
    ['Consistent look', 'One theme colour is applied across the website and portal.'],
    ['Search friendly', 'Every page has its own title, description and address, with a sitemap.'],
    ['Controlled access', 'Only administrators can change the website.']]],
  recruitment: ['Recruitment keeps your open roles and applicants together. Create an opening with its department and number of positions, then add candidates and move them through screening, interview, offer and hiring.\n\nInterview dates and notes stay with each candidate, so the people involved work from the same information.', [
    ['Know where each person stands', 'One stage per candidate, visible to the hiring team.'],
    ['Plan interviews', 'Interview dates are recorded next to the name.'],
    ['Track open positions', 'See which roles are open, on hold or closed.'],
    ['Keep applicant data restricted', 'Ordinary employees cannot see candidates.']]],
  performance: ['Performance records the goals agreed with each person for a period, how far they have progressed and the result of the review.\n\nBecause goals are written down at the start, the review discusses agreed work rather than memory.', [
    ['Clear expectations', 'Each goal is named, with its period.'],
    ['Progress during the period', 'Update the percentage as work moves on.'],
    ['Fair record', 'Rating and comments stay with the goal.'],
    ['Private by default', 'Staff see only their own reviews.']]],
  expenses: ['Expense claims replace paper slips and forwarded photos of bills. An employee enters the date, category, amount and what it was for, and the claim waits for approval.\n\nApproved claims can be marked paid, so both the employee and accounts know what is still outstanding. Payment itself is made through your bank or accounts system.', [
    ['Nothing gets lost', 'Every claim is listed with its status.'],
    ['Approval by another person', 'HR or managers cannot approve their own claims.'],
    ['Easy for accounts', 'Filter, review and export as CSV.'],
    ['Visible spending', 'Categories show where the money goes.']]],
  timesheets: ['Timesheets show how working hours are spent. Staff enter the date, project, hours and a short note about the work, and a manager approves it.\n\nOver time this gives a factual view of effort on each client project, useful for planning and billing.', [
    ['Hours tied to projects', 'See which work takes the time.'],
    ['Quick daily entry', 'A date, a number of hours and a line of description.'],
    ['Checked before use', 'Entries stay pending until approved.'],
    ['Data for billing', 'Export the records when you prepare invoices.']]],
};

// screen address: [heading, explanation]
export const SCREENS = {
  '/shots/dashboard.jpg': ['Your day at a glance', 'The dashboard summarises staff present, pending approvals, open leads, pipeline value and project progress. Each role sees the figures that concern it.'],
  '/shots/employees.jpg': ['Employee records', 'Keep each person’s code, contact details, department, designation, joining date and status in one searchable list.'],
  '/shots/attendance.jpg': ['Daily attendance', 'See who checked in and out, and whether the day was present, work from home, half day or absent.'],
  '/shots/payslips.jpg': ['Payslips', 'Run the month’s payroll, then open or print each payslip with gross pay, deductions and net pay.'],
  '/shots/leads.jpg': ['Sales pipeline', 'Every lead with its company, service, source, stage, deal value and next follow-up date. Search the list or export it.'],
  '/shots/projects.jpg': ['Client projects', 'Follow each project’s client, category, status, progress and due date.'],
  '/shots/tasks.jpg': ['Tasks', 'Assign work to a person, set its priority and due date, and follow it to done.'],
  '/shots/campaigns.jpg': ['Campaign list', 'Channel, status, budget, spend, clicks and leads for every campaign in one table.'],
  '/shots/seo.jpg': ['Keyword positions', 'Each keyword with its current and previous position, so movement is easy to read.'],
  '/shots/sites.jpg': ['Client website register', 'Record hosting, status and the expiry dates of domains and certificates.'],
  '/shots/content.jpg': ['Page editor', 'Choose a page, edit its sections, pictures and search title, then save to publish.'],
  '/shots/expenses.jpg': ['Claims and approvals', 'Claims are listed with date, category, amount and status, with Approve and Reject beside those waiting.'],
  '/shots/timesheets.jpg': ['Hours by project', 'Each entry shows the person, date, project, hours and approval status.'],
  '/shots/jobs.jpg': ['Job openings', 'List every role with its department, number of openings and whether it is still open.'],
  '/shots/candidates.jpg': ['Candidate stages', 'See each applicant’s role, current stage and interview date.'],
  '/shots/reviews.jpg': ['Goals and ratings', 'Goals by person and period, with progress, rating and review status.'],
};
