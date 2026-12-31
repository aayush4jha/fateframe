-- FATEFRAME analytics schema
-- Run this once in the Supabase SQL editor.

create extension if not exists "pgcrypto";

-- Anonymous session (one per browser)
create table if not exists anonymous_sessions (
  id uuid primary key default gen_random_uuid(),
  anon_id text not null unique,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  country text,
  device text,
  browser text,
  os text,
  user_agent text
);
create index if not exists idx_sessions_country on anonymous_sessions(country);
create index if not exists idx_sessions_device on anonymous_sessions(device);
create index if not exists idx_sessions_first_seen on anonymous_sessions(first_seen_at desc);

-- Visitor events (page visits, camera consent, etc.)
create table if not exists visitor_events (
  id uuid primary key default gen_random_uuid(),
  anon_id text not null,
  event_type text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_visitor_events_type on visitor_events(event_type);
create index if not exists idx_visitor_events_created on visitor_events(created_at desc);
create index if not exists idx_visitor_events_anon on visitor_events(anon_id);

-- Prediction events
create table if not exists prediction_events (
  id uuid primary key default gen_random_uuid(),
  anon_id text not null,
  archetype_id text not null,
  duration_ms integer,
  created_at timestamptz not null default now()
);
create index if not exists idx_prediction_events_archetype on prediction_events(archetype_id);
create index if not exists idx_prediction_events_created on prediction_events(created_at desc);

-- Export events
create table if not exists export_events (
  id uuid primary key default gen_random_uuid(),
  anon_id text not null,
  archetype_id text not null,
  with_face boolean not null,
  format text not null check (format in ('story','square')),
  status text not null check (status in ('clicked','success','failed')),
  created_at timestamptz not null default now()
);
create index if not exists idx_export_events_status on export_events(status);
create index if not exists idx_export_events_created on export_events(created_at desc);

-- Share events
create table if not exists share_events (
  id uuid primary key default gen_random_uuid(),
  anon_id text not null,
  archetype_id text,
  channel text not null,
  status text not null check (status in ('attempted','confirmed')),
  created_at timestamptz not null default now()
);
create index if not exists idx_share_events_channel on share_events(channel);
create index if not exists idx_share_events_created on share_events(created_at desc);

-- Row Level Security — lock everything down. Server key bypasses.
alter table anonymous_sessions enable row level security;
alter table visitor_events enable row level security;
alter table prediction_events enable row level security;
alter table export_events enable row level security;
alter table share_events enable row level security;

-- Materialized view for country breakdown
create or replace view country_analytics as
select
  coalesce(country, 'Unknown') as country,
  count(*)::int as visitors
from anonymous_sessions
group by country
order by visitors desc;

create or replace view hourly_analytics as
select
  date_trunc('hour', created_at) as hour,
  count(*)::int as visits
from visitor_events
where event_type = 'landing_view'
group by 1
order by 1 desc
limit 168;
