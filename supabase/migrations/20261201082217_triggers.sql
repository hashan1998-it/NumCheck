-- This function adds a profile row for a user who has just signed up, using
-- the same id as their row in Supabase Auth, and leaves the role and the ban
-- flag at their defaults of a normal, unbanned user. Every policy that checks
-- whether a user is banned looks for their profile row, so without it a new
-- user could not submit a single report. It runs with its owner's rights
-- because Supabase Auth inserts new users as its own database role, which has
-- no rights on the profiles table.
create function public.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

-- This trigger runs the function above once for every new user, right after
-- Supabase Auth has saved them, so the profile exists before the user can do
-- anything in the app.
create trigger create_profile
after insert on auth.users
for each row
execute function public.create_profile();

-- This function sets a report's updated_at to the current time whenever the
-- report is changed. The app shows when a report was last edited, and users
-- cannot write this column themselves, so the database has to keep it
-- correct.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- This trigger runs the function above before every update of a report, which
-- includes edits by the reporter, admin decisions through set_report_status
-- and the holds made by other triggers.
create trigger set_updated_at
before update on public.reports
for each row
execute function public.set_updated_at();
