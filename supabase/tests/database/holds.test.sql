begin;
\ir ../helpers.psql
select plan(8);

create temp table new_users as
select n, tests.create_user(interval '2 days') as id
from generate_series(1, 6) n;

create temp table old_users as
select n, tests.create_user(interval '30 days') as id
from generate_series(1, 4) n;

create temp table ids as
select tests.create_number() as attacked, tests.create_number() as calm;

grant select on new_users, old_users, ids to authenticated;

-- These checks prove the brigading hold on one number. One report from an
-- old account and four from new accounts all stay visible, because four is
-- below the limit. The fifth report from a new account within the hour,
-- sent by that user through the normal insert, holds all five new account
-- reports with the reason brigading, while the old account's report stays
-- visible. A sixth new account report in the same hour is held as well.
select tests.create_report(
  (select attacked from ids),
  (select id from old_users where n = 1)
);

select tests.create_report((select attacked from ids), id)
from new_users
where n <= 4;

select is(
  (
    select count(*)::int
    from public.reports
    where number_id = (select attacked from ids) and status = 'visible'
  ),
  5,
  'four new account reports and one old one all stay visible'
);

select tests.act_as((select id from new_users where n = 5));

insert into public.reports (number_id, user_id, category, channel, description)
select attacked, (select id from new_users where n = 5), 'scam', 'call',
  'Fifth new account'
from ids;

reset role;

select is(
  (
    select count(*)::int
    from public.reports
    where number_id = (select attacked from ids)
      and reporter_was_new
      and status = 'held'
      and hold_reason = 'brigading'
  ),
  5,
  'the fifth new account report within the hour holds all five'
);

select is(
  (
    select status
    from public.reports
    where user_id = (select id from old_users where n = 1)
  ),
  'visible',
  'the report from the old account stays visible'
);

select tests.create_report(
  (select attacked from ids),
  (select id from new_users where n = 6)
);

select is(
  (
    select status
    from public.reports
    where number_id = (select attacked from ids)
      and user_id = (select id from new_users where n = 6)
  ),
  'held',
  'a sixth new account report in the same hour is held too'
);

-- This check proves that only reports from the last hour count. A number
-- with four new account reports from two hours ago and one from now has
-- just one inside the window, so every report on it stays visible.
select tests.create_report(
  (select calm from ids),
  id,
  now() - interval '2 hours'
)
from new_users
where n <= 4;

select tests.create_report(
  (select calm from ids),
  (select id from new_users where n = 5)
);

select is(
  (
    select count(*)::int
    from public.reports
    where number_id = (select calm from ids) and status = 'visible'
  ),
  5,
  'new account reports older than an hour do not cause a hold'
);

-- These checks prove the flag hold. Three different users flag one visible
-- report through the normal insert, as themselves. After two flags the
-- report is still visible, and the third flag holds it with the reason
-- flags, even though none of the flaggers may change a report's status
-- directly.
create temp table flagged as
select tests.create_report(
  tests.create_number(),
  (select id from old_users where n = 1)
) as report_id;

grant select on flagged to authenticated;

select tests.act_as((select id from old_users where n = 2));

insert into public.report_flags (report_id, user_id)
select report_id, (select id from old_users where n = 2) from flagged;

select tests.act_as((select id from old_users where n = 3));

insert into public.report_flags (report_id, user_id)
select report_id, (select id from old_users where n = 3) from flagged;

reset role;

select is(
  (
    select status
    from public.reports
    where id = (select report_id from flagged)
  ),
  'visible',
  'a report with two flags stays visible'
);

select tests.act_as((select id from old_users where n = 4));

insert into public.report_flags (report_id, user_id)
select report_id, (select id from old_users where n = 4) from flagged;

reset role;

select is(
  (
    select status
    from public.reports
    where id = (select report_id from flagged)
  ),
  'held',
  'the third flag holds the report'
);

select is(
  (
    select hold_reason
    from public.reports
    where id = (select report_id from flagged)
  ),
  'flags',
  'the hold reason is flags'
);

select * from finish();
rollback;
