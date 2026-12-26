CREATE TABLE IF NOT EXISTS employees (
  id serial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  department text,
  designation text,
  joining_date date,
  monthly_salary numeric(12,2) NOT NULL DEFAULT 0 CHECK (monthly_salary >= 0),
  status text NOT NULL DEFAULT 'Active'
);
CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin','hr','manager','sales','employee')),
  password_hash text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  employee_id int REFERENCES employees(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_log (
  id serial PRIMARY KEY,
  user_id int,
  action text NOT NULL,
  detail text,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS pages (
  id serial PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('page','product','service','project','training','post')),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  cover text NOT NULL DEFAULT '',
  blocks jsonb NOT NULL DEFAULT '[]',
  meta_title text NOT NULL DEFAULT '',
  meta_description text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS attendance (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  day date NOT NULL,
  check_in timestamptz,
  check_out timestamptz,
  status text NOT NULL DEFAULT 'Present',
  UNIQUE (employee_id, day)
);
CREATE TABLE IF NOT EXISTS leaves (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  type text NOT NULL,
  from_date date NOT NULL,
  to_date date NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'Pending',
  CHECK (to_date >= from_date)
);
CREATE TABLE IF NOT EXISTS payslips (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  month text NOT NULL,
  gross numeric(12,2) NOT NULL,
  deductions numeric(12,2) NOT NULL,
  net numeric(12,2) NOT NULL,
  UNIQUE (employee_id, month)
);
CREATE TABLE IF NOT EXISTS holidays (id serial PRIMARY KEY, day date NOT NULL, name text NOT NULL);
CREATE TABLE IF NOT EXISTS leads (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text,
  phone text,
  company text,
  service text,
  source text NOT NULL DEFAULT 'Direct',
  stage text NOT NULL DEFAULT 'New',
  value numeric(12,2) NOT NULL DEFAULT 0,
  follow_up date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS projects (
  id serial PRIMARY KEY,
  name text NOT NULL,
  client text,
  category text,
  status text NOT NULL DEFAULT 'Planning',
  progress int NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  due_date date,
  budget numeric(12,2) NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS tasks (
  id serial PRIMARY KEY,
  title text NOT NULL,
  project_id int REFERENCES projects(id) ON DELETE SET NULL,
  employee_id int REFERENCES employees(id) ON DELETE SET NULL,
  priority text NOT NULL DEFAULT 'Medium',
  status text NOT NULL DEFAULT 'To do',
  due_date date
);
CREATE TABLE IF NOT EXISTS campaigns (
  id serial PRIMARY KEY,
  name text NOT NULL,
  client text,
  channel text,
  status text NOT NULL DEFAULT 'Draft',
  budget numeric(12,2) NOT NULL DEFAULT 0,
  spend numeric(12,2) NOT NULL DEFAULT 0,
  clicks int NOT NULL DEFAULT 0,
  leads_generated int NOT NULL DEFAULT 0,
  start_date date,
  end_date date
);
CREATE TABLE IF NOT EXISTS seo_keywords (
  id serial PRIMARY KEY,
  website text NOT NULL,
  keyword text NOT NULL,
  position int,
  previous_position int,
  search_volume int,
  target_url text,
  checked_on date
);
CREATE TABLE IF NOT EXISTS client_sites (
  id serial PRIMARY KEY,
  client text NOT NULL,
  url text NOT NULL,
  hosting text,
  status text NOT NULL DEFAULT 'Live',
  domain_expiry date,
  ssl_expiry date,
  notes text
);

-- Upgrades for databases created by an earlier version.
ALTER TABLE pages DROP CONSTRAINT IF EXISTS pages_type_check;
ALTER TABLE pages ADD CONSTRAINT pages_type_check CHECK (type IN ('page','product','service','project','training','post'));
ALTER TABLE pages ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS expenses (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  spent_on date NOT NULL,
  category text NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  description text,
  status text NOT NULL DEFAULT 'Pending'
);
CREATE TABLE IF NOT EXISTS timesheets (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  work_date date NOT NULL,
  project_id int REFERENCES projects(id) ON DELETE SET NULL,
  hours numeric(4,2) NOT NULL CHECK (hours > 0 AND hours <= 24),
  description text,
  status text NOT NULL DEFAULT 'Pending'
);
CREATE TABLE IF NOT EXISTS jobs (
  id serial PRIMARY KEY,
  title text NOT NULL,
  department text,
  openings int NOT NULL DEFAULT 1 CHECK (openings >= 0),
  status text NOT NULL DEFAULT 'Open',
  posted_on date
);
CREATE TABLE IF NOT EXISTS candidates (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text,
  phone text,
  job_id int REFERENCES jobs(id) ON DELETE SET NULL,
  stage text NOT NULL DEFAULT 'Applied',
  interview_date date,
  notes text
);
CREATE TABLE IF NOT EXISTS reviews (
  id serial PRIMARY KEY,
  employee_id int NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  period text NOT NULL,
  goal text NOT NULL,
  progress int NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  rating text,
  status text NOT NULL DEFAULT 'Goal set',
  comments text
);
