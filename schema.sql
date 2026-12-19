-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

-- Public reports: only workload inputs, never personal data.
create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  created_at timestamptz not null default now()
);

-- Leads: personal data lives here, separate from the public report.
create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text references reports(id),
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  intent text not null check (intent in ('save', 'price-alert')),
  monthly_savings numeric,
  created_at timestamptz not null default now()
);

-- Row level security on, with no policies: the browser (anon key) can read nothing.
-- Only the server, using the service role key, can read or write.
alter table reports enable row level security;
alter table leads enable row level security;

-- New tables are not exposed to the Data API automatically (project setting),
-- so grant access only to the server's service role. The anon/public key gets nothing.
grant usage on schema public to service_role;
grant select, insert on table reports to service_role;
grant select, insert on table leads to service_role;
