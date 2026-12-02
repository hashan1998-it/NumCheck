begin;
\ir ../helpers.psql
select plan(6);

-- These checks prove that the helpers create what the other test files rely
-- on. If a helper broke, every other file would fail in confusing ways, so
-- this file points straight at the helper instead.
create temp table ids as
select
  tests.create_user() as old_user,
  tests.create_user(interval '2 days', is_admin => true) as new_admin;
grant select on ids to anon, authenticated;

select is(
  (select count(*)::int from public.profiles),
  2,
  'create_user adds a profile through the sign-up trigger'
);

select ok(
  (
    select role = 'admin' and created_at < now() - interval '1 day'
    from public.profiles
    where id = (select new_admin from ids)
  ),
  'create_user sets the role and the account age'
);

select tests.act_as((select old_user from ids));

select is(
  auth.uid(),
  (select old_user from ids),
  'act_as makes auth.uid() return the chosen user'
);

select is(
  current_user::text,
  'authenticated',
  'act_as switches to the signed-in role'
);

select tests.act_as_visitor();

select is(auth.uid(), null, 'act_as_visitor clears the user id');

select is(
  current_user::text,
  'anon',
  'act_as_visitor switches to the visitor role'
);

select * from finish();
rollback;
