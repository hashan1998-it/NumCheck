-- This file fills the local database with sample data after every
-- npm run db:reset, so the pages have users, numbers, reports and disputes
-- to show during development. Ids, emails, phone numbers and texts are
-- fixed, and every time is written relative to the moment of the reset, so
-- each reset gives the same accounts, the same report ages and therefore
-- the same risk levels. The data goes through the real triggers, which
-- create the profiles, mark reports from new accounts and hold reports, so
-- it looks exactly like data made by real use. This file never runs against
-- the production database.

-- This table lists the sample accounts: one admin, twelve older accounts,
-- seven accounts younger than 7 days and one banned account. Every email
-- ends in .test, a domain reserved for testing, so no message can reach a
-- real person. The table only exists while this file runs.
create temp table seed_users (
  id uuid primary key,
  email text not null,
  account_age interval not null,
  role text not null default 'user',
  is_banned boolean not null default false
);

insert into seed_users (id, email, account_age, role, is_banned)
values
  ('00000000-0000-4000-8000-000000000001', 'admin@numcheck.test',
    interval '600 days', 'admin', false),
  ('00000000-0000-4000-8000-000000000101', 'user01@numcheck.test',
    interval '500 days', 'user', false),
  ('00000000-0000-4000-8000-000000000102', 'user02@numcheck.test',
    interval '480 days', 'user', false),
  ('00000000-0000-4000-8000-000000000103', 'user03@numcheck.test',
    interval '450 days', 'user', false),
  ('00000000-0000-4000-8000-000000000104', 'user04@numcheck.test',
    interval '420 days', 'user', false),
  ('00000000-0000-4000-8000-000000000105', 'user05@numcheck.test',
    interval '400 days', 'user', false),
  ('00000000-0000-4000-8000-000000000106', 'user06@numcheck.test',
    interval '300 days', 'user', false),
  ('00000000-0000-4000-8000-000000000107', 'user07@numcheck.test',
    interval '250 days', 'user', false),
  ('00000000-0000-4000-8000-000000000108', 'user08@numcheck.test',
    interval '220 days', 'user', false),
  ('00000000-0000-4000-8000-000000000109', 'user09@numcheck.test',
    interval '120 days', 'user', false),
  ('00000000-0000-4000-8000-000000000110', 'user10@numcheck.test',
    interval '90 days', 'user', false),
  ('00000000-0000-4000-8000-000000000111', 'user11@numcheck.test',
    interval '60 days', 'user', false),
  ('00000000-0000-4000-8000-000000000112', 'user12@numcheck.test',
    interval '30 days', 'user', false),
  ('00000000-0000-4000-8000-000000000113', 'user13@numcheck.test',
    interval '6 days', 'user', false),
  ('00000000-0000-4000-8000-000000000114', 'user14@numcheck.test',
    interval '5 days', 'user', false),
  ('00000000-0000-4000-8000-000000000115', 'user15@numcheck.test',
    interval '4 days', 'user', false),
  ('00000000-0000-4000-8000-000000000116', 'user16@numcheck.test',
    interval '3 days', 'user', false),
  ('00000000-0000-4000-8000-000000000117', 'user17@numcheck.test',
    interval '2 days', 'user', false),
  ('00000000-0000-4000-8000-000000000118', 'user18@numcheck.test',
    interval '1 day', 'user', false),
  ('00000000-0000-4000-8000-000000000119', 'user19@numcheck.test',
    interval '1 day', 'user', false),
  ('00000000-0000-4000-8000-000000000120', 'user20@numcheck.test',
    interval '100 days', 'user', true);

-- This statement creates the sample accounts in Supabase Auth, already
-- confirmed, so each one can sign in with a magic link sent to the local
-- mail viewer. The token columns are set to empty text instead of null,
-- because Supabase Auth fails with an error when it reads a null there
-- during sign-in. The create_profile trigger adds a profile for each
-- account as it is inserted.
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  created_at,
  updated_at
)
select
  '00000000-0000-0000-0000-000000000000',
  id,
  'authenticated',
  'authenticated',
  email,
  '',
  now() - account_age,
  '{"provider": "email", "providers": ["email"]}',
  '{}',
  '',
  '',
  '',
  '',
  now() - account_age,
  now() - account_age
from seed_users;

-- This statement links each account to the email sign-in method. Supabase
-- Auth looks for this link when someone asks for a magic link, and without
-- it the sign-in of an account created directly in the database fails.
insert into auth.identities (
  id,
  provider_id,
  user_id,
  identity_data,
  provider,
  created_at,
  updated_at
)
select
  id,
  id::text,
  id,
  json_build_object('sub', id::text, 'email', email)::jsonb,
  'email',
  now() - account_age,
  now() - account_age
from seed_users;

-- This statement gives each profile the account's real age, its role and
-- its ban flag. The trigger created the profiles with the time of the
-- reset, which would make every sample account look new, and the risk
-- weight of a report depends on how old the reporter's account was.
update public.profiles as p
set
  created_at = u.created_at,
  role = s.role,
  is_banned = s.is_banned
from seed_users as s
join auth.users as u on u.id = s.id
where p.id = s.id;
