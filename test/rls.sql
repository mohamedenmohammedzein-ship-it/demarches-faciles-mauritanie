-- À exécuter sur une base de test avec les migrations déjà appliquées.
begin;

insert into public.service_reports(category, description, issue, created_at)
select 'education', 'DONNÉE FICTIVE — justificatif', 'documents',
       date_trunc('month', now() at time zone 'UTC') at time zone 'UTC' - interval '2 days'
from generate_series(1, 5);
insert into public.service_reports(category, description, issue, created_at)
values ('transport', 'DONNÉE FICTIVE — petit groupe', 'payment',
        date_trunc('month', now() at time zone 'UTC') at time zone 'UTC' - interval '2 days'),
       ('education', 'DONNÉE FICTIVE — mois courant', 'documents', now());

do $$
declare r text; op text;
begin
  foreach r in array array['anon','authenticated'] loop
    foreach op in array array['SELECT','INSERT','UPDATE','DELETE'] loop
      if has_table_privilege(r,'public.service_reports',op)
        or has_table_privilege(r,'public.contact_messages',op)
        or has_table_privilege(r,'public.report_events',op)
        or (op <> 'DELETE' and (
          has_any_column_privilege(r,'public.service_reports',op)
          or has_any_column_privilege(r,'public.contact_messages',op)
          or has_any_column_privilege(r,'public.report_events',op)
        )) then raise exception 'Privilège indésirable pour % %',r,op; end if;
    end loop;
    if has_function_privilege(r,'public.mvp_change_status(uuid,text,uuid)','EXECUTE')
      or has_function_privilege(r,'public.service_report_counts()','EXECUTE')
      or has_function_privilege(r,'public.mvp_public_stats()','EXECUTE') then
      raise exception 'RPC privée accessible à %',r;
    end if;
  end loop;
  if has_table_privilege('service_role','public.service_reports','DELETE')
    or has_any_column_privilege('service_role','public.service_reports','UPDATE')
    or has_any_column_privilege('service_role','public.contact_messages','SELECT') then
    raise exception 'Privilège serveur excessif sur les tables MVP';
  end if;
  if (select count(*) from pg_class where relnamespace = 'public'::regnamespace
      and relname in ('service_reports','contact_messages','report_events') and relrowsecurity) <> 3
  then raise exception 'RLS manquante'; end if;
end $$;

set local role anon;
do $$ begin
  begin perform description from public.service_reports;
    raise exception 'Lecture anonyme possible';
  exception when insufficient_privilege then null; end;
  begin insert into public.service_reports(category,description) values ('education','Cas fictif');
    raise exception 'Écriture anonyme possible';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

set local role service_role;
do $$
declare report uuid;
begin
  if (select count(*) from public.mvp_public_stats()) <> 1
    or (select total from public.mvp_public_stats()) <> 5 then
    raise exception 'Seuil ou fenêtre de publication incorrects';
  end if;
  select id into report from public.service_reports where category = 'transport' limit 1;
  if not public.mvp_change_status(report,'review','00000000-0000-0000-0000-000000000001') then
    raise exception 'Statut non modifié';
  end if;
end $$;
reset role;

do $$ begin
  if (select count(*) from public.report_events where old_status = 'received' and new_status = 'review') <> 1 then
    raise exception 'Événement manquant';
  end if;
end $$;
rollback;
