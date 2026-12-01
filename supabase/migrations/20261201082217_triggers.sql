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

-- This function records on a new report whether the reporter's account was
-- new when the report was made, meaning created less than 7 days before the
-- report. The risk calculation counts such reports at half weight, so that a
-- burst of freshly made accounts cannot push an innocent number to High. The
-- value is worked out here and saved once, because the client must not be
-- trusted to send it, and because the report should keep its weight even
-- after the account grows older. The 7 days match NEW_ACCOUNT_DAYS in the
-- app's config, so a change in one place must be made in the other too.
create function public.set_reporter_was_new()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.reporter_was_new = exists (
    select 1
    from public.profiles
    where id = new.user_id
      and created_at > new.created_at - interval '7 days'
  );
  return new;
end;
$$;

-- This trigger runs the function above before every new report is saved, so
-- the value is in place from the first moment the report exists.
create trigger set_reporter_was_new
before insert on public.reports
for each row
execute function public.set_reporter_was_new();

-- This function refuses a new report when its author has already submitted
-- 10 reports in the last 24 hours, raising the error report_rate_limit_reached
-- that the app turns into a "limit reached" message. It slows down anyone
-- trying to flood the site with reports, whether by hand or with a script
-- that calls the public API directly. It first takes a lock for this one
-- user, so two reports sent at the same moment are counted one after the
-- other; without the lock both could count 9 earlier reports and both be
-- saved, ending at 11. The limit of 10 in 24 hours is copied in the app's
-- config as REPORT_RATE_LIMIT and REPORT_RATE_WINDOW_HOURS for display text,
-- so a change here must be made there too.
create function public.enforce_report_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));

  if (
    select count(*)
    from public.reports
    where user_id = new.user_id
      and created_at > now() - interval '24 hours'
  ) >= 10 then
    raise exception 'report_rate_limit_reached'
      using hint = 'A user can submit 10 reports in 24 hours.';
  end if;

  return new;
end;
$$;

-- This trigger runs the function above before every new report is saved, so
-- a report over the limit is refused before anything is written.
create trigger enforce_report_rate_limit
before insert on public.reports
for each row
execute function public.enforce_report_rate_limit();

-- This index lists each user's reports in order of time, so the rate limit
-- can count one user's reports from the last 24 hours without reading every
-- report in the table on each new insert.
create index reports_user_id_created_at_idx
on public.reports (user_id, created_at);
