-- Exécuter uniquement sur l’instance jetable de démonstration.
-- Les descriptions, les dates et les volumes suivants sont fictifs.
begin;
with month_start as (
  select date_trunc('month', now() at time zone 'UTC') at time zone 'UTC' as utc
)
insert into public.service_reports(category, description, issue, difficulty, created_at)
select fixture.domain, 'DÉMONSTRATION FICTIVE — ' || fixture.description,
       fixture.issue, 'medium', month_start.utc - make_interval(days => fixture.days_ago)
from month_start
cross join (values
  ('education', 'documents', 'Justificatif PDF refusé lors d’une inscription scolaire.', 12, 12),
  ('education', 'documents', 'Pièce jointe refusée pendant une inscription scolaire.', 43, 6),
  ('transport', 'payment', 'Paiement indisponible pour un dossier de permis.', 8, 5)
) as fixture(domain, issue, description, days_ago, quantity)
cross join lateral generate_series(1, fixture.quantity);
commit;
