begin;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+$'),
  message text not null check (char_length(btrim(message)) between 1 and 2000)
);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant insert (name, email, message) on public.contact_messages to anon;
grant all on public.contact_messages to service_role;

drop policy if exists "Visitors can send a message" on public.contact_messages;
create policy "Visitors can send a message"
  on public.contact_messages for insert to anon
  with check (true);

create table if not exists public.service_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  category text not null check (category in ('administration', 'education', 'sante', 'emploi', 'autre')),
  description text not null check (char_length(btrim(description)) between 1 and 1200)
);

alter table public.service_reports enable row level security;
revoke all on public.service_reports from public, anon, authenticated;
grant insert (category, description) on public.service_reports to anon;
grant all on public.service_reports to service_role;

drop policy if exists "Visitors can report a service issue" on public.service_reports;
create policy "Visitors can report a service issue"
  on public.service_reports for insert to anon
  with check (true);

commit;
