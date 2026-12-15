# Working on Baraka To-Do

Set the app up first: see [Run it locally](README.md#run-it-locally). The work is split into [GitHub issues](../../issues), and [docs/CHECKLIST.md](docs/CHECKLIST.md) lists every requirement.

## Pick an issue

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

## Before you start coding

This Next.js version has breaking changes from older tutorials. For example, `middleware.ts` is now `proxy.ts`. Read [AGENTS.md](AGENTS.md) and the docs in `node_modules/next/dist/docs/` before relying on an older guide.

After pulling changes that add a migration, run `npx supabase migration up` to update your local database.
