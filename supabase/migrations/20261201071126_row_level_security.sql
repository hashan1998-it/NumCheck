-- This function returns true when the person making the request has the admin
-- role in their profile, and false for everyone else, including signed-out
-- visitors. Policies call it whenever a rule says only an admin may do
-- something. It runs with the rights of its owner instead of the caller,
-- because it reads the profiles table, and the policies on profiles call this
-- same function; if it ran with the caller's rights, each call would start the
-- profiles policies again and Postgres would stop with an infinite recursion
-- error. The empty search_path makes it read the real public.profiles table,
-- so nobody can swap in a table of their own with the same name.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- These statements remove every privilege that Supabase gives signed-out
-- visitors (anon) and signed-in users (authenticated) on new tables by
-- default, which includes deleting rows and even emptying a whole table. The
-- grants further down then give back only what each role really needs,
-- column by column where it matters, so anything not listed is refused. This
-- is needed because the publishable key ships to the browser, so anyone can
-- send requests straight to these tables without going through the app.
revoke all on public.profiles from anon, authenticated;
revoke all on public.phone_numbers from anon, authenticated;
revoke all on public.reports from anon, authenticated;
revoke all on public.report_flags from anon, authenticated;
revoke all on public.disputes from anon, authenticated;
revoke all on public.admin_audit_log from anon, authenticated;

-- Row-level security makes every request pass a policy for each row it reads
-- or changes, and a table with no matching policy returns no rows and accepts
-- no changes. It is turned on for all six tables, so a table only allows what
-- the policies below say.
alter table public.profiles enable row level security;
alter table public.phone_numbers enable row level security;
alter table public.reports enable row level security;
alter table public.report_flags enable row level security;
alter table public.disputes enable row level security;
alter table public.admin_audit_log enable row level security;

-- Signed-in users may read profiles, but the policy below limits this to
-- their own row unless they are an admin. The only column anyone may change
-- is is_banned, so an admin can ban and unban users but cannot use the same
-- request to change someone's role. Profiles are created by a database
-- trigger when a user signs up, so nobody needs to insert them directly.
grant select on public.profiles to authenticated;
grant update (is_banned) on public.profiles to authenticated;

-- This policy lets a signed-in user read their own profile, which the app
-- needs to know whether they are banned or an admin, and lets an admin read
-- every profile to manage users. Other users' profiles stay hidden, so one
-- user cannot see when another user's account was created or whether it is
-- banned.
create policy "Users read own profile, admins read all"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

-- This policy lets only an admin update profiles. Together with the column
-- grant above, it means the only change that can ever be made through the
-- public API is an admin banning or unbanning a user.
create policy "Admins update profiles"
on public.profiles
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Everyone may read phone numbers, because the number page is public and
-- visitors who are not signed in must be able to check a number. Only signed-
-- in users may add one, and only its e164 value, because a number row is
-- created when someone submits the first report about it.
grant select on public.phone_numbers to anon, authenticated;
grant insert (e164) on public.phone_numbers to authenticated;

-- This policy lets anyone, signed in or not, read every phone number row.
-- These rows only hold the number itself, and the number is already public on
-- its page.
create policy "Anyone reads phone numbers"
on public.phone_numbers
for select
to anon, authenticated
using (true);

-- This policy lets a signed-in user who is not banned add a phone number,
-- which happens just before their first report about that number is saved. A
-- banned user has no reason to add numbers, because they cannot report them.
create policy "Users who are not banned add phone numbers"
on public.phone_numbers
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and not is_banned
  )
);

-- Everyone may read reports, limited by the policies below. Signed-in users
-- may only fill in the columns a reporter chooses, so status, hold_reason and
-- reporter_was_new always start with the values the database gives them, and
-- a report cannot arrive already marked as visible after a hold or as coming
-- from an old account. When editing, a user may only change the category,
-- channel and description, so a report cannot be moved to another number or
-- another user.
grant select on public.reports to anon, authenticated;
grant insert (number_id, user_id, category, channel, description)
on public.reports to authenticated;
grant update (category, channel, description)
on public.reports to authenticated;
grant delete on public.reports to authenticated;

-- This policy lets signed-out visitors read only visible reports. Held reports
-- wait for a moderator and removed reports were taken down, so neither may
-- appear on a public page.
create policy "Visitors read visible reports"
on public.reports
for select
to anon
using (status = 'visible');

-- This policy lets a signed-in user read visible reports and all of their own
-- reports, so they can still see a report of theirs that is held or removed.
-- An admin can read every report, because the review queue lists held and
-- flagged reports. Other people's held reports stay hidden from normal users.
create policy "Users read visible and own reports, admins read all"
on public.reports
for select
to authenticated
using (
  status = 'visible'
  or user_id = (select auth.uid())
  or (select public.is_admin())
);

-- This policy lets a signed-in user add a report only under their own user id
-- and only while they are not banned. Without the user id check, someone could
-- submit reports in another user's name, and without the ban check a banned
-- user could keep reporting through the public API.
create policy "Users who are not banned add own reports"
on public.reports
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and not is_banned
  )
);

-- This policy lets a user edit only their own reports, because a report is
-- one person's account of what happened and nobody else may change it.
create policy "Users update own reports"
on public.reports
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- This policy lets a user delete only their own reports, so they can take back
-- a report they no longer stand behind, but cannot delete anyone else's.
create policy "Users delete own reports"
on public.reports
for delete
to authenticated
using (user_id = (select auth.uid()));

-- Signed-in users may read flags, limited to admins by the policy below, and
-- may add a flag by giving only the report and their own user id.
grant select on public.report_flags to authenticated;
grant insert (report_id, user_id) on public.report_flags to authenticated;

-- This policy lets only an admin read flags, because the review queue shows
-- which reports were flagged. Normal users do not need to see who flagged
-- what, and hiding it avoids arguments between reporters and flaggers.
create policy "Admins read flags"
on public.report_flags
for select
to authenticated
using ((select public.is_admin()));

-- This policy lets a signed-in user who is not banned flag a report, only
-- under their own user id. Flags can hold a report, so a banned user or
-- someone pretending to be another user must not be able to add them.
create policy "Users who are not banned add own flags"
on public.report_flags
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and not is_banned
  )
);

-- Anyone may start a dispute, signed in or not, because a number's owner may
-- never have made an account. They may only fill in the number, their email
-- and their explanation, so a dispute cannot arrive already verified or with
-- a published response. Signed-in users may read and update disputes, limited
-- to admins by the policies below, and only the columns an admin uses to
-- verify and resolve a dispute can be changed.
grant insert (number_id, contact_email, explanation)
on public.disputes to anon, authenticated;
grant select on public.disputes to authenticated;
grant update (
  owner_response,
  response_published,
  status,
  verification_code,
  verified_at,
  resolved_at
) on public.disputes to authenticated;

-- This policy lets anyone submit a dispute. Nobody except an admin can read
-- disputes, so the app must not ask for the new row back after inserting it.
create policy "Anyone submits disputes"
on public.disputes
for insert
to anon, authenticated
with check (true);

-- This policy lets only an admin read disputes, because each one holds the
-- claimed owner's email address and the verification code, which must stay
-- private.
create policy "Admins read disputes"
on public.disputes
for select
to authenticated
using ((select public.is_admin()));

-- This policy lets only an admin update disputes, because verifying ownership,
-- publishing the owner's response and resolving the dispute are admin
-- decisions.
create policy "Admins update disputes"
on public.disputes
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Signed-in users may read and add audit log entries, limited to admins by
-- the policies below. Nobody gets update or delete, so an entry can never be
-- changed or removed once it is written.
grant select on public.admin_audit_log to authenticated;
grant insert (admin_id, action, target_type, target_id, details)
on public.admin_audit_log to authenticated;

-- This policy lets only an admin read the audit log, because it is a record
-- of admin actions that admins use to check each other's work.
create policy "Admins read audit log"
on public.admin_audit_log
for select
to authenticated
using ((select public.is_admin()));

-- This policy lets an admin add an audit log entry only under their own user
-- id, so an entry always names the admin who really took the action.
create policy "Admins add own audit log entries"
on public.admin_audit_log
for insert
to authenticated
with check (
  admin_id = (select auth.uid()) and (select public.is_admin())
);

-- This view lists the public responses that verified number owners have
-- posted, showing only the number and the response text. A response appears
-- only after an admin publishes it and only while the dispute is verified or
-- upheld, so text from an unverified claimant never reaches a number page.
-- The view runs with its owner's rights, which lets visitors read these two
-- columns even though they cannot read the disputes table at all; the
-- contact email and the verification code stay hidden because the view does
-- not include them. Supabase's checker warns about views like this, and here
-- that behaviour is exactly what is wanted.
create view public.public_owner_responses as
select number_id, owner_response
from public.disputes
where response_published
  and status in ('verified', 'upheld')
  and owner_response is not null;

-- These statements make the view read-only for visitors and users. A simple
-- view over one table can also accept inserts and updates, and because this
-- one runs with its owner's rights, Supabase's default privileges would
-- otherwise let anyone write into the disputes table through it.
revoke all on public.public_owner_responses from anon, authenticated;
grant select on public.public_owner_responses to anon, authenticated;

-- This function lets an admin approve a held or flagged report by making it
-- visible again, or take it down by marking it removed. Approving also clears
-- the hold reason, because the report is no longer held, while removing keeps
-- it so the review history shows why the report was held. It exists because
-- admins and normal users share the same database role, so giving that role
-- the right to change status would also let every user put their own held
-- report back on the page; instead nobody can change status directly, and
-- this function checks that the caller is an admin before it does.
create function public.set_report_status(report_id uuid, new_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can change a report''s status'
      using errcode = '42501';
  end if;

  if new_status not in ('visible', 'removed') then
    raise exception 'A report can only be made visible or removed'
      using errcode = '22023';
  end if;

  update public.reports
  set
    status = new_status,
    hold_reason = case
      when new_status = 'visible' then null
      else hold_reason
    end
  where id = report_id;

  if not found then
    raise exception 'Report not found' using errcode = 'P0002';
  end if;
end;
$$;

-- These statements let only signed-in users call the function, because
-- Postgres lets everyone run a new function by default. A signed-out visitor
-- could never pass the admin check anyway, but there is no reason to let them
-- try.
revoke execute on function public.set_report_status(uuid, text)
from public, anon;
grant execute on function public.set_report_status(uuid, text)
to authenticated;
