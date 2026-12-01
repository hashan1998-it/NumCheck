-- This table holds one row for every user who has signed up, and its id is
-- the same as the user's id in Supabase Auth. Auth keeps the login details,
-- while this table keeps what the app itself needs to know about a user:
-- whether they are an admin, whether they are banned, and when the account
-- was created, which decides whether their reports count as coming from a
-- new account. The row is deleted together with the Auth user, so deleting
-- an account starts the chain that unlinks that user's reports and removes
-- their flags.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_banned boolean not null default false,
  created_at timestamptz not null default now()
);

-- This table holds one row for every phone number that has been reported at
-- least once, stored in E.164 form such as +94771234567. The e164 column is
-- unique because the same number can be typed as 0771234567, 077 123 4567 or
-- +94771234567, and all of these must lead to one row, or the reports about
-- one number would be split across several rows and its risk level would be
-- too low. A row is only created when the first report arrives, so random
-- searches do not fill the table with numbers nobody has reported.
create table public.phone_numbers (
  id uuid primary key default gen_random_uuid(),
  e164 text not null unique,
  created_at timestamptz not null default now()
);

-- This table holds the reports that users write about phone numbers. The
-- category list must match the ReportCategory type in the app, and the
-- description limits of 10 and 500 characters must match DESCRIPTION_MIN and
-- DESCRIPTION_MAX, because the app checks the same rules first to show clear
-- error messages and the database checks them again for requests that skip
-- the app. The user_id becomes null when the reporter deletes their account,
-- so the warning stays for others but no longer points to that person. The
-- status, hold_reason and reporter_was_new columns are meant to be set by the
-- database itself, and a removed report stays in the table so moderators and
-- disputes can still see what was said.
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  number_id uuid not null references public.phone_numbers (id),
  user_id uuid references public.profiles (id) on delete set null,
  category text not null check (
    category in ('scam', 'fake_bank', 'lottery', 'harassment', 'spam', 'safe')
  ),
  channel text not null check (channel in ('call', 'sms', 'whatsapp')),
  description text not null check (
    char_length(description) between 10 and 500
  ),
  status text not null default 'visible' check (
    status in ('visible', 'held', 'removed')
  ),
  hold_reason text check (hold_reason in ('flags', 'brigading')),
  reporter_was_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- This constraint allows each user only one report per phone number, so one
  -- person cannot raise a number's risk level by reporting it again and
  -- again. Reports whose user_id became null after an account was deleted do
  -- not clash with each other, because Postgres never treats two nulls as
  -- equal in a unique constraint.
  constraint reports_one_per_user_per_number unique (number_id, user_id)
);

-- This table records that a user has flagged a report as false or abusive.
-- The primary key is the pair of report and user, so each user can flag a
-- report only once and three flags really come from three different people.
-- A flag is deleted when its report or its user is deleted, because a flag
-- only means something while both of them still exist.
create table public.report_flags (
  report_id uuid not null references public.reports (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (report_id, user_id)
);

-- This table holds disputes from people who say they own a reported number
-- and that the reports are wrong. A dispute starts as pending and changes
-- nothing on the number page; it becomes verified when the owner sends the
-- admin's verification code back from that number, and it ends as upheld or
-- rejected. The contact email and the code are private to admins, and the
-- owner's public response is only shown once an admin publishes it, so a
-- stranger cannot post text on a number's page just by filling in the form.
create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  number_id uuid not null references public.phone_numbers (id),
  contact_email text not null,
  explanation text not null,
  owner_response text,
  response_published boolean not null default false,
  status text not null default 'pending' check (
    status in ('pending', 'verified', 'upheld', 'rejected')
  ),
  verification_code text,
  verified_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- This table records every action an admin takes, such as hiding a report,
-- banning a user or resolving a dispute, with what was changed and when. It
-- exists so that admin power can be checked afterwards, for example when a
-- number owner asks why a report was removed. The admin_id becomes null if
-- the admin account is deleted, so the record of what happened is kept
-- instead of disappearing with the account; the design documents do not
-- cover this case, so this choice is made here.
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
