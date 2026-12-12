# Baraka To-Do · Team warmup

Team Baraka's warmup for the ATF AI Challenge: a **to-do list web app with user accounts**, live on a public HTTPS URL. Passing the warmup unlocks the AI evaluation and the 90-day build.

- **The brief:** [docs/Warm_Up_Brief_ToDo_Web_App.pdf](docs/Warm_Up_Brief_ToDo_Web_App.pdf)
- **Checklist:** [docs/CHECKLIST.md](docs/CHECKLIST.md), every requirement as a tick box
- **Time:** 7 days from the moment the warmup unlocks
- **Judged on:** how well we build, secure and ship it, not feature count. A feature that doesn't work on the live URL counts as missing.

## How we split the work

The work is broken into [GitHub issues](../../issues), grouped into three milestones:

| Milestone | What | Rule |
| --- | --- | --- |
| **1 · Core app** | Accounts, lists, items, data privacy | Everything here is required |
| **2 · Ship it** | Deploy, test account, final README, end-to-end check | Required: without a live URL we aren't judged |
| **3 · Stretch** | Extras such as dark mode, filters, CI | Only after milestones 1 and 2 work on the live URL |

**To pick an issue:**

1. Open the [issues list](../../issues). Issues marked `good first issue` are a gentle start.
2. Check the issue's **Depends on** line. Start only when those issues are done, or agree with whoever owns them.
3. Comment "I'll take this" and assign yourself (**Assignees → assign yourself**). Take one issue at a time.
4. If you're stuck for more than a few hours, say so in the issue or on WhatsApp. Asking early is better than missing the deadline.

## How we work

1. **Branch per issue:** `git switch -c 12-rename-list` (issue number, then a short name).
2. **Small commits** with clear messages, e.g. `feat(lists): rename a list`.
3. **Open a pull request** into `main` and write `Closes #12` in the description so the issue closes on merge.
4. **The lead reviews and merges.** Anyone is welcome to review the lead's PRs. Reviewers: try it locally, check it against the issue's "Done when" list, and look for leaked secrets.
5. **Never commit secrets.** `.env.local` is git-ignored; only `.env.example` (with placeholder values) is committed.

## Stack (proposed)

| Part | Choice | Why |
| --- | --- | --- |
| Web app | Next.js 16 (App Router), React, TypeScript, Tailwind CSS | One codebase for pages and server code; free hosting on Vercel |
| Accounts and database | Supabase (Auth + Postgres) | Password hashing is built in, and Row Level Security lets the database itself keep each user's data private |
| Hosting | Vercel (app) + Supabase Cloud (database) | Both free and always on, so judges never hit a sleeping server |

If you'd prefer a different stack, raise it in the first issue before anyone builds on this one.

> **Heads-up:** this Next.js version has breaking changes from older tutorials. For example, `middleware.ts` is now `proxy.ts`. Read [AGENTS.md](AGENTS.md) and the docs in `node_modules/next/dist/docs/` before relying on an older guide.

## Run it locally

You need [Node.js](https://nodejs.org) 22 or later and [Docker](https://docs.docker.com/get-docker/) (running).

```bash
git clone https://github.com/Kevinobote/team-baraka-warmup.git
cd team-baraka-warmup
npm install
npx supabase start               # first run downloads the images, a few minutes
cp .env.example .env.local
npx supabase status              # prints the local API URL and publishable key
```

Put those two values in `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, then:

```bash
npm run dev                      # http://localhost:3000
npx supabase stop                # when you're done
```

Local sign-ups need no email confirmation. Supabase Studio, to look at the database, is at http://127.0.0.1:54323.

After pulling changes that add a migration, run `npx supabase migration up` to apply it.

To check that users can't reach each other's data, with the database running:

```bash
npm run test:rls
```

## Deliverables (what we submit)

- [ ] Live URL of the deployed app
- [ ] Repository link (shared with the judges if private)
- [ ] This README, finished: what we built, stack and hosting, how to run it locally, known issues
- [ ] Test account (email and password) with at least one list holding both done and open items
- [ ] Optional: a demo video of 3 minutes or less
