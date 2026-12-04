-- These statements let visitors and signed-in users read every column of a
-- report except user_id, which says who wrote it. The id is not a name, but it
-- is the same on every report by one person, so anyone could have collected
-- all the reports that person ever wrote and perhaps worked out who they are.
-- Signed-in users lose the column too, because anyone can sign up. The policies
-- can still compare user_id with the current user, so people keep access to
-- their own reports.
revoke select on public.reports from anon, authenticated;
grant select (
  id,
  number_id,
  category,
  channel,
  description,
  status,
  hold_reason,
  reporter_was_new,
  created_at,
  updated_at
) on public.reports to anon, authenticated;
