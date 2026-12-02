This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Database tests

The database rules (constraints, row-level security and triggers) are tested with [pgTAP](https://pgtap.org) test files in `supabase/tests/database/`. Each file runs inside a transaction that is rolled back at the end, so the tests never change your local data.

Start the local database (Docker must be running), then run the tests:

```bash
npm run db:start
npm run test:db
```

The tests cover:

- one report per user per number, and the limit of 10 reports in 24 hours
- `reporter_was_new` being set by the database from the account's age
- profile creation on sign-up and `updated_at` on edit
- the brigading hold (5 reports from new accounts in an hour) and the flag hold (3 flags)
- row-level security for visitors, users, banned users and admins, including the public owner response view

They do not cover what happens when two requests arrive at the same moment (the locks in the rate limit, brigading and flag triggers), because pgTAP runs on a single connection.

CI runs the same tests in the `db` job on every pull request.

> Never run `supabase test db --remote`. The tests create users and reports while they run, so they belong on the local database only.

After changing a migration, run `npm run db:reset` to rebuild the local database and `npm run db:types` to regenerate `src/types/database.ts`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
