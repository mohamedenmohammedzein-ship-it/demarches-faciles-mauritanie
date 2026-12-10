create or replace function public.service_report_counts()
returns table (category text, total bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select reports.category, count(*)
  from public.service_reports as reports
  group by reports.category
$$;

revoke all on function public.service_report_counts() from public;
grant execute on function public.service_report_counts() to anon, authenticated;
