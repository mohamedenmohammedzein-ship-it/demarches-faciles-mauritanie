begin;

revoke all on public.service_reports, public.contact_messages from public, anon, authenticated;
revoke insert (category, description) on public.service_reports from anon, authenticated, public;
revoke insert (name, email, message) on public.contact_messages from anon, authenticated, public;
drop policy if exists "Visitors can report a service issue" on public.service_reports;
drop policy if exists "Visitors can send a message" on public.contact_messages;
revoke execute on function public.service_report_counts() from public, anon, authenticated;

alter table public.service_reports drop constraint service_reports_category_check;
alter table public.service_reports
  add constraint service_reports_category_check check (category in (
    'administration','education','sante','etat-civil','transport','fiscalite',
    'emploi','protection-sociale','municipal','autre'
  )),
  add column difficulty text not null default 'medium' check (difficulty in ('low','medium','high')),
  add column issue text not null default 'other' check (issue in ('access','documents','payment','delay','other')),
  add column status text not null default 'received' check (status in ('received','review','resolved')),
  add column reference_hash text unique check (reference_hash ~ '^[a-f0-9]{64}$');

revoke all on public.service_reports, public.contact_messages from service_role;
grant select (id, created_at, category, description, difficulty, issue, status, reference_hash),
      insert (category, description, difficulty, issue, reference_hash)
  on public.service_reports to service_role;
grant insert (name, email, message) on public.contact_messages to service_role;

create index service_reports_created_idx on public.service_reports (created_at desc, id desc);

create table public.report_events (
  event_id bigint generated always as identity primary key,
  report_id uuid not null references public.service_reports(id) on delete cascade,
  actor uuid not null,
  old_status text not null,
  new_status text not null,
  occurred_at timestamptz not null default now()
);

alter table public.report_events enable row level security;
revoke all on public.report_events from public, anon, authenticated, service_role;

create function public.mvp_change_status(report uuid, next_status text, actor_id uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare previous text;
begin
  select status into previous from public.service_reports where id = report for update;
  if not found then return false; end if;
  if previous = next_status then return true; end if;
  update public.service_reports set status = next_status where id = report;
  insert into public.report_events(report_id, actor, old_status, new_status)
    values(report, actor_id, previous, next_status);
  return true;
end;
$$;

create function public.mvp_public_stats()
returns table (month date, domain text, issue text, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select date_trunc('month', created_at at time zone 'UTC')::date, category, reports.issue, count(*)
  from public.service_reports as reports
  where created_at >= (date_trunc('month', now() at time zone 'UTC') - interval '12 months') at time zone 'UTC'
    and created_at < date_trunc('month', now() at time zone 'UTC') at time zone 'UTC'
  group by 1, 2, 3
  having count(*) >= 5
  order by 1, 2, 3
$$;

revoke all on function public.mvp_change_status(uuid,text,uuid), public.mvp_public_stats() from public, anon, authenticated;
grant execute on function public.mvp_change_status(uuid,text,uuid), public.mvp_public_stats() to service_role;
commit;
