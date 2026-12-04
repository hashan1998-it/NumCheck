begin;
\ir ../helpers.psql
select plan(10);

create temp table ids as
select
  tests.create_user(interval '30 days') as old_user,
  tests.create_user(interval '2 days') as new_user,
  tests.create_user(interval '8 days') as week_old_user,
  tests.create_number() as number_id;
grant select on ids to anon, authenticated;

-- These checks prove that a user can report a number only once. The first
-- report is saved and the second one on the same number is refused with the
-- unique violation code 23505, which the app turns into an "already
-- reported" message, so one person cannot push a number's risk level up by
-- reporting it again and again.
select tests.act_as((select old_user from ids));

select lives_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select number_id, old_user, 'scam', 'call', 'First report on it'
    from ids
  $$,
  'a user can report a number once'
);

select throws_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select number_id, old_user, 'spam', 'sms', 'Second report on it'
    from ids
  $$,
  '23505',
  null,
  'a second report by the same user on the same number is refused'
);

reset role;

-- These checks prove the limit of 10 reports in 24 hours. The user already
-- has one report from above and gets 8 more inside the window plus 10 that
-- are 25 hours old, which must not count. The 10th report inside the window
-- is still saved, and the 11th is refused with report_rate_limit_reached.
select tests.create_report(
  tests.create_number(),
  (select old_user from ids),
  now() - interval '25 hours'
)
from generate_series(1, 10);

select tests.create_report(tests.create_number(), (select old_user from ids))
from generate_series(1, 8);

select is(
  (
    select count(*)::int
    from public.reports
    where user_id = (select old_user from ids)
      and created_at > now() - interval '24 hours'
  ),
  9,
  'the user has 9 reports in the last 24 hours'
);

create temp table spare_numbers as
select tests.create_number() as tenth, tests.create_number() as eleventh;
grant select on spare_numbers to authenticated;

select tests.act_as((select old_user from ids));

select lives_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select tenth, (select old_user from ids), 'scam', 'call', 'Tenth today'
    from spare_numbers
  $$,
  'the 10th report in 24 hours is saved'
);

select throws_ok(
  $$
    insert into public.reports (
      number_id, user_id, category, channel, description
    )
    select eleventh, (select old_user from ids), 'scam', 'call',
      'Eleventh today'
    from spare_numbers
  $$,
  'P0001',
  'report_rate_limit_reached',
  'the 11th report in 24 hours is refused'
);

reset role;

-- These checks prove that the database decides whether a report came from a
-- new account, using the account's age when the report is made. An account
-- that is 2 days old counts as new and one that is 8 days old does not, and
-- even a value sent with the insert is replaced, so a client can never
-- choose the weight of its own report.
select tests.act_as((select new_user from ids));

insert into public.reports (number_id, user_id, category, channel, description)
select number_id, new_user, 'scam', 'call', 'From a new account'
from ids;

select tests.act_as((select week_old_user from ids));

insert into public.reports (number_id, user_id, category, channel, description)
select number_id, week_old_user, 'scam', 'call', 'From a week old account'
from ids;

reset role;

select is(
  (
    select reporter_was_new
    from public.reports
    where user_id = (select new_user from ids)
  ),
  true,
  'a report from a 2 day old account is marked as new'
);

select is(
  (
    select reporter_was_new
    from public.reports
    where user_id = (select week_old_user from ids)
  ),
  false,
  'a report from an 8 day old account is not marked as new'
);

insert into public.reports (
  number_id, user_id, category, channel, description, reporter_was_new
)
select tests.create_number(), new_user, 'scam', 'call', 'Sent as old', false
from ids;

select is(
  (
    select bool_and(reporter_was_new)
    from public.reports
    where user_id = (select new_user from ids)
  ),
  true,
  'a value sent with the insert is replaced by the database'
);

-- These checks prove that editing a report moves its updated_at to the time
-- of the edit, so the app can show when a report was last changed even
-- though users cannot write that column themselves. The trigger is switched
-- off while the setup makes the reports look 3 days old, because otherwise
-- it would set updated_at back to now and the check would pass for the wrong
-- reason.
alter table public.reports disable trigger set_updated_at;

update public.reports
set updated_at = now() - interval '3 days'
where user_id = (select new_user from ids);

alter table public.reports enable trigger set_updated_at;

select ok(
  (
    select bool_and(updated_at < now() - interval '2 days')
    from public.reports
    where user_id = (select new_user from ids)
  ),
  'the setup made the reports look 3 days old'
);

select tests.act_as((select new_user from ids));

update public.reports
set description = 'Edited description text'
where description in ('From a new account', 'Sent as old');

reset role;

select ok(
  (
    select bool_and(updated_at = now())
    from public.reports
    where user_id = (select new_user from ids)
  ),
  'editing a report sets updated_at to the time of the edit'
);

select * from finish();
rollback;
