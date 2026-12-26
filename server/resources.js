// One definition per portal module. The API validates against it and the UI is built from it.
const f = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra });
const sel = (name, label, options) => f(name, label, 'select', { options, required: true });
const emp = (required = true) => f('employee_id', 'Employee', 'ref', { ref: 'employees', required });

const HR = ['admin', 'hr'];
const LEAD = ['admin', 'hr', 'manager'];
const SALES = ['admin', 'manager', 'sales'];
const ALL = ['admin', 'hr', 'manager', 'sales', 'employee'];

export const resources = {
  employees: { label: 'Employees', group: 'HRMS', read: LEAD, write: HR, fields: [
    f('code', 'Employee code', 'text', { required: true }), f('name', 'Name', 'text', { required: true }),
    f('email', 'Email', 'email', { required: true }), f('phone', 'Phone'), f('department', 'Department'),
    f('designation', 'Designation'), f('joining_date', 'Joining date', 'date'),
    f('monthly_salary', 'Monthly salary (INR)', 'number', { private: ['manager'] }),
    sel('status', 'Status', ['Active', 'On notice', 'Exited'])] },
  attendance: { label: 'Attendance', group: 'HRMS', read: ALL, write: HR, own: ['employee', 'sales'], fields: [
    emp(), f('day', 'Date', 'date', { required: true }), sel('status', 'Status', ['Present', 'Work from home', 'Half day', 'Absent'])],
    extra: ['check_in', 'check_out'] },
  leaves: { label: 'Leave requests', group: 'HRMS', read: ALL, write: LEAD, own: ['employee', 'sales'], selfCreate: true, noSelfEdit: true, fields: [
    emp(), sel('type', 'Leave type', ['Casual', 'Sick', 'Earned', 'Unpaid']),
    f('from_date', 'From', 'date', { required: true }), f('to_date', 'To', 'date', { required: true }),
    f('reason', 'Reason', 'textarea'), sel('status', 'Status', ['Pending', 'Approved', 'Rejected'])] },
  payslips: { label: 'Payslips', group: 'HRMS', read: ['admin', 'hr', 'employee', 'sales', 'manager'], write: HR, own: ['employee', 'sales', 'manager'], fields: [
    emp(), f('month', 'Month (YYYY-MM)', 'month', { required: true }), f('gross', 'Gross', 'number', { required: true }),
    f('deductions', 'Deductions', 'number', { required: true }), f('net', 'Net pay', 'number', { required: true })] },
  holidays: { label: 'Holidays', group: 'HRMS', read: ALL, write: HR, fields: [
    f('day', 'Date', 'date', { required: true }), f('name', 'Holiday', 'text', { required: true })] },
  expenses: { label: 'Expense claims', group: 'HRMS', read: ALL, write: LEAD, own: ['employee', 'sales'], selfCreate: true, noSelfEdit: true, fields: [
    emp(), f('spent_on', 'Date', 'date', { required: true }), sel('category', 'Category', ['Travel', 'Food', 'Accommodation', 'Supplies', 'Phone and internet', 'Other']),
    f('amount', 'Amount (INR)', 'number', { required: true }), f('description', 'Description', 'textarea'),
    sel('status', 'Status', ['Pending', 'Approved', 'Rejected', 'Paid'])] },
  timesheets: { label: 'Timesheets', group: 'HRMS', read: ALL, write: LEAD, own: ['employee', 'sales'], selfCreate: true, noSelfEdit: true, fields: [
    emp(), f('work_date', 'Date', 'date', { required: true }), f('project_id', 'Project', 'ref', { ref: 'projects' }),
    f('hours', 'Hours', 'number', { required: true, max: 24 }), f('description', 'Work done', 'textarea'),
    sel('status', 'Status', ['Pending', 'Approved', 'Rejected'])] },
  jobs: { label: 'Job openings', group: 'Talent', read: LEAD, write: HR, fields: [
    f('title', 'Role', 'text', { required: true }), f('department', 'Department'), f('openings', 'Openings', 'number', { int: true, required: true }),
    sel('status', 'Status', ['Open', 'On hold', 'Closed']), f('posted_on', 'Posted on', 'date')] },
  candidates: { label: 'Candidates', group: 'Talent', read: LEAD, write: LEAD, fields: [
    f('name', 'Candidate', 'text', { required: true }), f('email', 'Email', 'email'), f('phone', 'Phone'),
    f('job_id', 'Role', 'ref', { ref: 'jobs' }), sel('stage', 'Stage', ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected']),
    f('interview_date', 'Interview date', 'date'), f('notes', 'Notes', 'textarea')] },
  reviews: { label: 'Performance', group: 'Talent', read: ALL, write: LEAD, own: ['employee', 'sales'], noSelfEdit: true, fields: [
    emp(), f('period', 'Period', 'text', { required: true }), f('goal', 'Goal', 'text', { required: true }),
    f('progress', 'Progress %', 'number', { int: true, max: 100 }), f('rating', 'Rating (1 to 5)', 'select', { options: ['1', '2', '3', '4', '5'] }),
    sel('status', 'Status', ['Goal set', 'Self review', 'Reviewed']), f('comments', 'Comments', 'textarea')] },
  leads: { label: 'Sales leads', group: 'Sales', read: SALES, write: SALES, fields: [
    f('name', 'Contact name', 'text', { required: true }), f('email', 'Email', 'email'), f('phone', 'Phone'),
    f('company', 'Company'), f('service', 'Service'), f('source', 'Source'),
    sel('stage', 'Stage', ['New', 'Contacted', 'Proposal', 'Negotiation', 'Won', 'Lost']),
    f('value', 'Deal value (INR)', 'number'), f('follow_up', 'Follow up', 'date'), f('notes', 'Notes', 'textarea')] },
  projects: { label: 'Client projects', group: 'Delivery', read: ALL, write: ['admin', 'manager'], fields: [
    f('name', 'Project', 'text', { required: true }), f('client', 'Client'),
    sel('category', 'Category', ['Website', 'Software', 'Digital marketing', 'SEO', 'HRMS', 'Support']),
    sel('status', 'Status', ['Planning', 'In progress', 'Testing', 'Delivered', 'On hold']),
    f('progress', 'Progress %', 'number', { int: true, max: 100 }), f('due_date', 'Due date', 'date'),
    f('budget', 'Budget (INR)', 'number', { private: ['employee', 'sales'] })] },
  tasks: { label: 'Tasks', group: 'Delivery', read: ALL, write: ['admin', 'manager'], own: ['employee', 'sales'], fields: [
    f('title', 'Task', 'text', { required: true }), f('project_id', 'Project', 'ref', { ref: 'projects' }), emp(false),
    sel('priority', 'Priority', ['Low', 'Medium', 'High']), sel('status', 'Status', ['To do', 'Doing', 'Review', 'Done']),
    f('due_date', 'Due date', 'date')] },
  campaigns: { label: 'Digital marketing', group: 'Growth', read: SALES, write: SALES, fields: [
    f('name', 'Campaign', 'text', { required: true }), f('client', 'Client'),
    sel('channel', 'Channel', ['Google Ads', 'Meta Ads', 'LinkedIn', 'Email', 'WhatsApp', 'Content']),
    sel('status', 'Status', ['Draft', 'Running', 'Paused', 'Completed']),
    f('budget', 'Budget', 'number'), f('spend', 'Spend', 'number'), f('clicks', 'Clicks', 'number', { int: true }),
    f('leads_generated', 'Leads', 'number', { int: true }), f('start_date', 'Start', 'date'), f('end_date', 'End', 'date')] },
  seo_keywords: { label: 'SEO tracking', group: 'Growth', read: SALES, write: SALES, fields: [
    f('website', 'Website', 'text', { required: true }), f('keyword', 'Keyword', 'text', { required: true }),
    f('position', 'Current rank', 'number', { int: true }), f('previous_position', 'Previous rank', 'number', { int: true }),
    f('search_volume', 'Monthly searches', 'number', { int: true }), f('target_url', 'Target page'), f('checked_on', 'Checked on', 'date')] },
  client_sites: { label: 'Client websites', group: 'Delivery', read: ['admin', 'manager'], write: ['admin', 'manager'], fields: [
    f('client', 'Client', 'text', { required: true }), f('url', 'Website URL', 'text', { required: true }), f('hosting', 'Hosting'),
    sel('status', 'Status', ['Live', 'Maintenance', 'Down', 'Development']),
    f('domain_expiry', 'Domain expiry', 'date'), f('ssl_expiry', 'SSL expiry', 'date'), f('notes', 'Notes', 'textarea')] },
};
