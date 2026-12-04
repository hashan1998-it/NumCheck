begin;
\ir ../helpers.psql
select plan(33);

create temp table ids as
select
  tests.create_user() as user_a,
  tests.create_user() as user_b,
  tests.create_user(banned => true) as banned_user,
  tests.create_user(is_admin => true) as admin_user,
  tests.create_number() as number_one,
  tests.create_number() as number_two;

alter table ids add column visible_report uuid, add column held_report uuid;

update ids set
  visible_report = tests.create_report(number_one, user_b),
  held_report = tests.create_report(number_two, user_b);

update public.reports
set status = 'held', hold_reason = 'flags'
where id = (select held_report from ids);

insert into public.disputes (
  number_id,
  contact_email,
  explanation,
  owner_response,
  response_published,
  status,
  verification_code
)
select number_one, 'published@example.test', 'This is my number',
  'Published response', true, 'verified', 'CODE-1'
from ids
union all
select number_one, 'hidden@example.test', 'This is my number',
  'Unpublished response', false, 'verified', 'CODE-2'
from ids;

insert into public.disputes (number_id, contact_email, explanation)
select number_two, 'pending@example.test', 'This is my number too'
from ids;

grant select on ids to anon, authenticated;

-- These checks prove that row-level security is switched on for all six
-- tables and that the admin check runs with its owner's rights. A table
-- without it would answer every request with every row, and an admin check
-- with the caller's rights would fail with an infinite recursion error.
select is(
  (
    select count(*)::int
    from pg_class
    where relnamespace = 'public'::regnamespace
      and relkind = 'r'
      and relrowsecurity
  ),
  6,
  'row-level security is on for all six tables'
);

select ok(
  (select prosecdef from pg_proc where oid = 'public.is_admin'::regproc),
  'is_admin runs with its owner''s rights'
);

-- These checks prove what a signed-out visitor can do. They can read phone
-- numbers and visible reports but not held ones, they can submit a dispute
-- but not mark it as verified, and they cannot report, read disputes, read
-- profiles or see who wrote a report.
select tests.act_as_visitor();

select is(
  (select count(*)::int from public.reports),
  1,
  'a visitor reads only the visible report'
);

select is(
  (select count(*)::int from public.phone_numbers),
  2,
  'a visitor reads phone numbers'
);

select lives_ok(
  $$
    insert into public.disputes (number_id, contact_email, explanation)
    select number_one, 'owner@example.test', 'This number is mine'
    from ids
  $$,
  'a visitor can submit a dispute'
);

select throws_ok(
  $$
    insert into public.disputes (
      number_id, contact_email, explanation, status
    )
    select number_one, 'owner@example.test', 'This number is mine',
      'verified'
    from ids
  $$,
  '42501',
  'permission denied for table disputes',
  'a visitor cannot submit a dispute that is already verified'
);

select throws_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select number_one, null, 'scam', 'call', 'Report while signed out'
    from ids
  $$,
  '42501',
  'permission denied for table reports',
  'a visitor cannot submit a report'
);

select throws_ok(
  'select * from public.disputes',
  '42501',
  'permission denied for table disputes',
  'a visitor cannot read disputes'
);

select throws_ok(
  'select * from public.profiles',
  '42501',
  'permission denied for table profiles',
  'a visitor cannot read profiles'
);

select throws_ok(
  'select user_id from public.reports',
  '42501',
  'permission denied for table reports',
  'a visitor cannot see who wrote a report'
);

-- These checks prove what a normal signed-in user cannot do. They cannot
-- report in another user's name, cannot set or change the columns the
-- database owns, cannot see who wrote a report, cannot read or edit other
-- users' held reports, and cannot read disputes or ban anyone. Their own
-- report and edit still work.
select tests.act_as((select user_a from ids));

select throws_ok(
  'select user_id from public.reports',
  '42501',
  'permission denied for table reports',
  'a user cannot see who wrote a report'
);

select throws_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select number_one, user_b, 'scam', 'call', 'In someone else''s name'
    from ids
  $$,
  '42501',
  'new row violates row-level security policy for table "reports"',
  'a user cannot report with another user''s id'
);

select lives_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select number_one, user_a, 'scam', 'call', 'My own report text'
    from ids
  $$,
  'a user can report with their own id'
);

select throws_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description, status
    )
    select number_two, user_a, 'scam', 'call', 'Arrives as held', 'held'
    from ids
  $$,
  '42501',
  'permission denied for table reports',
  'a user cannot choose the status of a new report'
);

select throws_ok(
  $$update public.reports set status = 'removed'$$,
  '42501',
  'permission denied for table reports',
  'a user cannot change status'
);

select throws_ok(
  $$update public.reports set hold_reason = 'flags'$$,
  '42501',
  'permission denied for table reports',
  'a user cannot change hold_reason'
);

select throws_ok(
  'update public.reports set reporter_was_new = true',
  '42501',
  'permission denied for table reports',
  'a user cannot change reporter_was_new'
);

select lives_ok(
  $$
    update public.reports
    set description = 'My edited report text'
    where description = 'My own report text'
  $$,
  'a user can edit their own report'
);

select is(
  (
    select count(*)::int
    from public.reports
    where id = (select held_report from ids)
  ),
  0,
  'a user cannot read another user''s held report'
);

update public.reports
set description = 'Changed by someone else'
where id = (select visible_report from ids);

select is(
  (select count(*)::int from public.disputes),
  0,
  'a user cannot read disputes'
);

select throws_ok(
  $$select public.set_report_status(
    (select held_report from ids), 'visible'
  )$$,
  '42501',
  'Only admins can change a report''s status',
  'a user cannot change a status through set_report_status'
);

update public.profiles set is_banned = true;

reset role;

select is(
  (
    select count(*)::int
    from public.reports
    where description = 'Changed by someone else'
  ),
  0,
  'a user cannot edit another user''s report'
);

select is(
  (select count(*)::int from public.profiles where is_banned),
  1,
  'a user cannot ban anyone'
);

-- These checks prove that a banned user can neither report nor flag, even
-- though both requests would be allowed for a normal user.
select tests.act_as((select banned_user from ids));

select throws_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select number_one, banned_user, 'scam', 'call', 'Report while banned'
    from ids
  $$,
  '42501',
  'new row violates row-level security policy for table "reports"',
  'a banned user cannot submit a report'
);

select throws_ok(
  $$
    insert into public.report_flags (report_id, user_id)
    select visible_report, banned_user from ids
  $$,
  '42501',
  'new row violates row-level security policy for table "report_flags"',
  'a banned user cannot flag a report'
);

-- These checks prove the two public views about disputes. One has only the
-- number and the response text and the other only the number, never the
-- email or the code. A visitor sees only the response an admin has
-- published, and only the number whose dispute is verified, not the one
-- whose dispute is still pending.
reset role;

select columns_are(
  'public',
  'public_owner_responses',
  array['number_id', 'owner_response'],
  'the owner response view has only number_id and owner_response'
);

select columns_are(
  'public',
  'public_disputed_numbers',
  array['number_id'],
  'the disputed numbers view has only number_id'
);

select tests.act_as_visitor();

select results_eq(
  'select owner_response from public.public_owner_responses',
  $$values ('Published response'::text)$$,
  'a visitor sees only the published response'
);

select results_eq(
  'select number_id from public.public_disputed_numbers',
  'select number_one from ids',
  'a visitor sees only the number with a verified dispute'
);

-- These checks prove what an admin can do. They can read every dispute
-- with its email, and can make a held report visible through
-- set_report_status, but even they cannot change a status directly or
-- delete audit log entries.
select tests.act_as((select admin_user from ids));

select is(
  (
    select count(*)::int
    from public.disputes
    where contact_email is not null
  ),
  4,
  'an admin reads every dispute with its email'
);

select throws_ok(
  $$
    update public.reports
    set status = 'visible'
    where id = (select held_report from ids)
  $$,
  '42501',
  'permission denied for table reports',
  'an admin cannot change a status directly'
);

select lives_ok(
  $$select public.set_report_status(
    (select held_report from ids), 'visible'
  )$$,
  'an admin can make a held report visible through set_report_status'
);

select throws_ok(
  'delete from public.admin_audit_log',
  '42501',
  'permission denied for table admin_audit_log',
  'nobody can delete audit log entries'
);

select * from finish();
rollback;
