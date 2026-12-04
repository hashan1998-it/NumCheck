-- This view lists the numbers that have a verified dispute which is not
-- resolved yet, and nothing else about the dispute. A number with a high risk
-- level shows as disputed while its owner's case is open, and visitors cannot
-- read the disputes table, because it holds the owner's email and code. The
-- view runs with its owner's rights, so it can read that table for them.
-- Supabase's checker warns about views like this, and here that behaviour is
-- exactly what is wanted.
create view public.public_disputed_numbers as
select distinct number_id
from public.disputes
where status = 'verified';

-- These statements let visitors and users read the view and do nothing else
-- with it.
revoke all on public.public_disputed_numbers from anon, authenticated;
grant select on public.public_disputed_numbers to anon, authenticated;
