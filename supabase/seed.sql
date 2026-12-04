-- This file fills an empty database with sample data, so the pages have
-- users, numbers, reports and disputes to show during development. CI loads
-- it before the database tests, and the cloud database holds it until
-- launch. Ids, emails, phone numbers and texts are fixed, and every time is
-- written relative to the moment the file runs, so each run gives the same
-- accounts, the same report ages and therefore the same risk levels. The
-- data goes through the real triggers, which create the profiles, mark
-- reports from new accounts and hold reports, so it looks exactly like data
-- made by real use. All of it must be removed from the cloud database before
-- launch, so that no real visitor sees made-up reports.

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

-- This statement adds fifteen sample phone numbers, 070 000 0001 to
-- 070 000 0015. They are written in one obvious block so that they read as
-- made up, because this file is public and a real person's number must
-- never be shown here as a scam number. Each id ends in 2 followed by the
-- number's last two digits, so number 7 has an id ending in 207.
insert into public.phone_numbers (id, e164, created_at)
select
  format('00000000-0000-4000-8000-%s', lpad((200 + n)::text, 12, '0'))::uuid,
  '+94700000' || lpad(n::text, 3, '0'),
  now() - interval '400 days'
from generate_series(1, 15) as n;

-- This table lists the sample reports by number, reporter and age, and the
-- comment above each group says which risk level the number should get.
-- Together the numbers cover every level: unverified with fewer than 3
-- reports, low, medium, high, high at the exact boundary of 3, a high
-- number with a verified dispute that shows as disputed, a medium number
-- with a pending dispute, a number whose new account reports were held as
-- brigading, a number with flagged reports and a number with a removed
-- report. The age of each report is after the reporter's account was
-- created, so the triggers mark exactly the intended reports as new. The
-- table only exists while this file runs.
create temp table seed_reports (
  report_no int primary key,
  number_no int not null,
  user_no int not null,
  category text not null,
  channel text not null,
  age interval not null,
  description text not null
);

insert into seed_reports values
  -- Number 1: one report, so it is unverified.
  (1, 1, 1, 'scam', 'call', interval '3 days',
    'Caller said my parcel was stuck at customs and asked for a fee.'),
  -- Number 2: two reports, so it is still unverified.
  (2, 2, 2, 'scam', 'whatsapp', interval '10 days',
    'Message offered a part time job and then asked for a deposit.'),
  (3, 2, 3, 'fake_bank', 'call', interval '20 days',
    'Said they were from my bank and asked for the code sent to me.'),
  -- Number 3: three spam reports from new accounts, 3 x 0.25 = 0.75. The
  -- score is low but nobody said safe, so it is unverified.
  (4, 3, 13, 'spam', 'sms', interval '2 days',
    'Keeps sending loan offers every morning, never asked for them.'),
  (5, 3, 14, 'spam', 'sms', interval '3 days',
    'Promotional messages about a loan with no interest, very annoying.'),
  (6, 3, 15, 'spam', 'sms', interval '2 days',
    'Got the same loan advertisement three times in one day.'),
  -- Number 4: three scam reports over a year old, 3 x 0.25 = 0.75. The
  -- score is low but nobody said safe, so it is unverified.
  (7, 4, 1, 'scam', 'call', interval '400 days',
    'Asked me to pay to release a prize I never entered for.'),
  (8, 4, 2, 'scam', 'call', interval '390 days',
    'Pretended to be a relative in trouble and asked for money.'),
  (9, 4, 3, 'scam', 'call', interval '380 days',
    'Asked for card details to cancel an order I never made.'),
  -- Number 5: two scam and two safe reports, net 0, low.
  (10, 5, 4, 'scam', 'call', interval '15 days',
    'Rang late at night and demanded money for a fake fine.'),
  (11, 5, 5, 'scam', 'sms', interval '16 days',
    'Text claimed my electricity would be cut unless I paid today.'),
  (12, 5, 6, 'safe', 'call', interval '14 days',
    'This is the delivery company I ordered from, they were real.'),
  (13, 5, 7, 'safe', 'call', interval '12 days',
    'Real courier, they called to confirm my address and came on time.'),
  -- Number 6: three problem reports and one safe report, 3 - 1 = 2, medium.
  (14, 6, 8, 'scam', 'call', interval '30 days',
    'Asked me to buy gift cards to settle a tax payment.'),
  (15, 6, 9, 'scam', 'whatsapp', interval '25 days',
    'Sent a link to claim a refund that asked for my bank login.'),
  (16, 6, 10, 'lottery', 'sms', interval '20 days',
    'Said I won a car in a lucky draw and must pay the transport fee.'),
  (17, 6, 11, 'safe', 'call', interval '10 days',
    'They are a real insurance agent, I checked with the company.'),
  -- Number 7: four spam reports, 4 x 0.5 = 2, medium.
  (18, 7, 1, 'spam', 'sms', interval '50 days',
    'Daily messages about property for sale, cannot stop them.'),
  (19, 7, 2, 'spam', 'call', interval '45 days',
    'Recorded voice selling land plots, calls during work hours.'),
  (20, 7, 3, 'spam', 'sms', interval '42 days',
    'Advertising messages about apartments, replied stop but no change.'),
  (21, 7, 4, 'spam', 'call', interval '40 days',
    'Sales call about housing projects, very pushy salesperson.'),
  -- Number 8: two reports 200 days old count 0.5 each and two recent ones
  -- count 1 each, 0.5 + 0.5 + 1 + 1 = 3, exactly the boundary of high.
  (22, 8, 5, 'scam', 'call', interval '200 days',
    'Claimed to be from the telephone company and asked for my PIN.'),
  (23, 8, 6, 'scam', 'call', interval '200 days',
    'Said my SIM would be blocked unless I shared the code I received.'),
  (24, 8, 7, 'scam', 'call', interval '8 days',
    'Same telephone company story, wanted the code from my messages.'),
  (25, 8, 8, 'scam', 'sms', interval '6 days',
    'Text warned my number would be closed and asked me to call back.'),
  -- Number 9: five recent fake bank reports, 5, high.
  (26, 9, 1, 'fake_bank', 'call', interval '9 days',
    'Said there was a suspicious payment and asked for my card number.'),
  (27, 9, 2, 'fake_bank', 'call', interval '8 days',
    'Claimed to be the bank fraud team and asked for my online password.'),
  (28, 9, 3, 'fake_bank', 'call', interval '7 days',
    'Knew my name and asked me to read out the code the bank sent.'),
  (29, 9, 9, 'fake_bank', 'sms', interval '6 days',
    'Message said my account was locked with a link to a fake bank site.'),
  (30, 9, 10, 'fake_bank', 'call', interval '5 days',
    'Asked to move my savings to a safe account to protect it.'),
  -- Number 10: six recent problem reports of different kinds, 6, high.
  (31, 10, 4, 'lottery', 'sms', interval '11 days',
    'Told me I won a lottery and must pay a processing fee first.'),
  (32, 10, 5, 'lottery', 'call', interval '10 days',
    'Prize winner call, asked for a payment to send the prize.'),
  (33, 10, 6, 'harassment', 'call', interval '9 days',
    'Shouted at me and called again many times after I hung up.'),
  (34, 10, 7, 'scam', 'whatsapp', interval '8 days',
    'Asked for a small loan, pretending to be a friend with a new phone.'),
  (35, 10, 11, 'harassment', 'sms', interval '7 days',
    'Threatening messages after I refused to pay for the prize.'),
  (36, 10, 12, 'lottery', 'call', interval '6 days',
    'Again the lottery story, this time they said it was the last chance.'),
  -- Number 11: four recent scam reports, 4, high, and a verified dispute
  -- added below makes it show as disputed.
  (37, 11, 8, 'scam', 'call', interval '20 days',
    'Asked for payment to unlock a parcel, said it was from abroad.'),
  (38, 11, 9, 'scam', 'call', interval '18 days',
    'Parcel story again, they wanted a bank transfer before delivery.'),
  (39, 11, 10, 'scam', 'sms', interval '16 days',
    'Text about a held parcel with a payment link.'),
  (40, 11, 11, 'scam', 'call', interval '15 days',
    'Said customs needed a fee, the caller was rude when I asked questions.'),
  -- Number 12: two scam and one spam report, 1 + 1 + 0.5 = 2.5, medium,
  -- with a pending dispute added below that does not change the level.
  (41, 12, 12, 'scam', 'call', interval '14 days',
    'Offered to double my money in a week through an investment.'),
  (42, 12, 1, 'scam', 'whatsapp', interval '12 days',
    'Investment scheme, asked me to bring friends and pay to join.'),
  (43, 12, 2, 'spam', 'sms', interval '11 days',
    'Messages advertising an investment club, sent every few days.'),
  -- Number 13: one report from an older account, then five reports from new
  -- accounts within the last hour. The brigading trigger holds the five, so
  -- only one report is visible and the number is unverified.
  (44, 13, 3, 'scam', 'call', interval '2 days',
    'Asked for my bank details to send a refund I was not owed.'),
  (45, 13, 13, 'scam', 'call', interval '50 minutes',
    'This number is a scam, everyone should block it right now.'),
  (46, 13, 14, 'scam', 'call', interval '40 minutes',
    'Scam number, do not answer, they will take your money.'),
  (47, 13, 15, 'scam', 'call', interval '30 minutes',
    'Total fraud, this number cheated many people I know.'),
  (48, 13, 16, 'scam', 'call', interval '20 minutes',
    'Warning to all, this is a scammer, report and block it.'),
  (49, 13, 17, 'scam', 'call', interval '10 minutes',
    'Scammer number, please everyone report it as well.'),
  -- Number 14: four recent scam reports, 4, high. Three users flag the
  -- fourth report, which holds it, and two users flag the first report,
  -- which stays visible. The three visible reports still give 3, high.
  (50, 14, 6, 'scam', 'call', interval '9 days',
    'Asked for a fee to reconnect my water supply.'),
  (51, 14, 7, 'scam', 'call', interval '8 days',
    'Water board story, wanted payment by a money transfer app.'),
  (52, 14, 8, 'scam', 'sms', interval '7 days',
    'Text about an unpaid water bill with a strange payment link.'),
  (53, 14, 12, 'scam', 'call', interval '6 days',
    'The owner of this number is a cheat and a liar, everyone knows.'),
  -- Number 15: one abusive report that the admin removed, plus two spam
  -- reports and one safe report that stay, 0.5 + 0.5 - 1 = 0.
  -- Only one of the three says safe, so it is unverified.
  (54, 15, 20, 'harassment', 'call', interval '30 days',
    'This person is a fool and everyone in the village hates them.'),
  (55, 15, 11, 'spam', 'sms', interval '20 days',
    'Messages about a clothing sale, too many of them.'),
  (56, 15, 12, 'spam', 'sms', interval '18 days',
    'Shop advertisements every weekend, not dangerous but annoying.'),
  (57, 15, 1, 'safe', 'call', interval '10 days',
    'This is a real clothing shop, I have bought from them.');

-- This statement saves the sample reports in order of age, oldest first, so
-- the triggers see them in the same order they would have arrived in real
-- life. Each report id ends in 3 followed by the report's number in the
-- list above, so report 45 has an id ending in 345.
insert into public.reports (
  id, number_id, user_id, category, channel, description, created_at
)
select
  format('00000000-0000-4000-8000-%s', lpad((300 + report_no)::text, 12, '0'))
    ::uuid,
  format('00000000-0000-4000-8000-%s', lpad((200 + number_no)::text, 12, '0'))
    ::uuid,
  format('00000000-0000-4000-8000-%s', lpad((100 + user_no)::text, 12, '0'))
    ::uuid,
  category,
  channel,
  description,
  now() - age
from seed_reports
order by age desc, report_no;

-- This statement adds the flags on number 14. Three users flag report 53,
-- whose text attacks the owner instead of describing a call, so the flag
-- trigger holds it, and two users flag report 50, which stays visible with
-- two flags so that the admin queue also shows a flagged report that is
-- not held yet.
insert into public.report_flags (report_id, user_id, created_at)
select
  format('00000000-0000-4000-8000-%s', lpad((300 + report_no)::text, 12, '0'))
    ::uuid,
  format('00000000-0000-4000-8000-%s', lpad((100 + user_no)::text, 12, '0'))
    ::uuid,
  now() - age
from (
  values
    (53, 1, interval '5 days'),
    (53, 2, interval '4 days'),
    (53, 3, interval '3 days'),
    (50, 4, interval '8 days'),
    (50, 5, interval '7 days')
) as flags (report_no, user_no, age);

-- This statement marks report 54, which only insults the owner, as removed
-- by the admin. The report stays in the table for the record but is never
-- shown, as a removed report would be after a real admin decision.
update public.reports
set status = 'removed'
where id = '00000000-0000-4000-8000-000000000354';

-- This statement records the admin's two decisions in the audit log:
-- banning user 20, who wrote the abusive report, and removing that report.
-- Every admin action is written to this log, so the sample data includes
-- the entries a real admin's actions would have left.
insert into public.admin_audit_log (
  admin_id, action, target_type, target_id, details, created_at
)
values
  (
    '00000000-0000-4000-8000-000000000001',
    'remove_report',
    'report',
    '00000000-0000-4000-8000-000000000354',
    '{"reason": "The report insults the owner instead of describing a call."}',
    now() - interval '29 days'
  ),
  (
    '00000000-0000-4000-8000-000000000001',
    'ban_user',
    'profile',
    '00000000-0000-4000-8000-000000000120',
    '{"reason": "Posted an abusive report."}',
    now() - interval '29 days'
  );

-- This statement adds the two sample disputes. The one on number 12 is
-- pending, because its owner has only filled in the form, so nothing on the
-- number page changes yet. The one on number 11 is verified, because its
-- owner sent the admin's code back from that number, and the admin has
-- published the owner's response; the number's high level therefore shows
-- as disputed, with the response on its page. Dispute ids end in 4 followed
-- by the number they are about, so the dispute on number 11 ends in 411.
insert into public.disputes (
  id,
  number_id,
  contact_email,
  explanation,
  owner_response,
  response_published,
  status,
  verification_code,
  verified_at,
  created_at
)
values
  (
    '00000000-0000-4000-8000-000000000412',
    '00000000-0000-4000-8000-000000000212',
    'owner12@numcheck.test',
    'This is my personal number. I sell investment courses and some people '
      || 'did not like my follow up messages, but I never asked anyone to '
      || 'pay to join anything.',
    null,
    false,
    'pending',
    null,
    null,
    now() - interval '2 days'
  ),
  (
    '00000000-0000-4000-8000-000000000411',
    '00000000-0000-4000-8000-000000000211',
    'owner11@numcheck.test',
    'I got this number from the network a month ago. The parcel calls must '
      || 'have come from the person who had it before me.',
    'I have had this number only since last month. I do not make calls '
      || 'about parcels and I have never asked anyone for money.',
    true,
    'verified',
    'NC-VERIFY-11',
    now() - interval '3 days',
    now() - interval '5 days'
  );

-- This statement records in the audit log that the admin verified the owner
-- of number 11 and published their response, the same entries a real admin
-- would leave when deciding the dispute above.
insert into public.admin_audit_log (
  admin_id, action, target_type, target_id, details, created_at
)
values
  (
    '00000000-0000-4000-8000-000000000001',
    'verify_dispute',
    'dispute',
    '00000000-0000-4000-8000-000000000411',
    '{"method": "Code sent back by SMS from the disputed number."}',
    now() - interval '3 days'
  ),
  (
    '00000000-0000-4000-8000-000000000001',
    'publish_owner_response',
    'dispute',
    '00000000-0000-4000-8000-000000000411',
    '{}',
    now() - interval '3 days'
  );
