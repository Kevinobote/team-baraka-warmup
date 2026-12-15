# Baraka To-Do

- **Live app:** https://team-baraka-warmup.vercel.app
- **Email:** `judges@example.com`
- **Password:** `letsget2onemil`

This test account already has a "Groceries" list with done and open items. You can also sign up with any email address: there's no confirmation step.

![Six lists, each shown as a coloured cloth with a patterned border](docs/screenshot-lists.png)

## What we built

A to-do list web app with user accounts, by Team Baraka, for the ATF AI Challenge warmup ([brief](docs/Warm_Up_Brief_ToDo_Web_App.pdf)).

- **Accounts:** sign up, log in and log out. You stay logged in after a refresh, and signed-out visitors are sent to the login page.
- **Lists:** create, rename and delete, with a confirmation before deleting. Each list shows how many items are open.
- **Items:** add, edit, tick, untick and delete. Done items are struck through and move to the bottom.
- **Any device:** everything is saved on the server, so your lists follow you. The layout works on phones and desktops, in light and dark mode.
- **Lost connection:** if you go offline, the app says so. Keep the page open and it saves your change when you're back.

Each list is designed as a kanga, the printed cotton cloth of the East African coast. Its border prints a little further with every item you finish. Kangas carry a saying, and ours is *Haba na haba hujaza kibaba*: little by little fills the measure.

![An open list: three of five items are done, so three fifths of the border is printed](docs/screenshot-list.png)

## Stack and hosting

| Part | Choice | Why |
| --- | --- | --- |
| Web app | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 | Pages and server code in one project |
| Accounts and database | Supabase (Auth and Postgres) | It handles passwords safely, and the database itself can keep each user's data private |
| Hosting | Vercel for the app, Supabase Cloud for the database | Every merge to `main` goes live automatically |

The browser never talks to the database. Pages and form submissions run on our server, which calls Supabase as the signed-in user.

| Folder | What's in it |
| --- | --- |
| `src/app` | Pages, and the server actions that change data (`actions/`) |
| `src/components` | Forms, pop-ups, item rows and the cloth design |
| `src/lib` | Supabase clients, validation and small helpers |
| `supabase/migrations` | Tables, limits and privacy rules |
| `tests` | Tests that try to reach another user's data |

## Security

- **Private data:** Postgres Row Level Security lets each user reach only their own lists and items, even with an edited URL or a hand-made API request. `npm run test:rls` checks this.
- **Passwords:** Supabase Auth stores only a hash, never the password.
- **Secrets:** the app uses only Supabase's publishable key, which is safe to share. There are no secret keys in this repository.
- **Transport:** all traffic uses HTTPS, and every response sends security headers (see `next.config.ts`).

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

If `supabase start` says a port is already in use, another Supabase project is probably running. Stop that one first.

Local sign-ups need no email confirmation. Supabase Studio, to look at the database, is at http://127.0.0.1:54323.

To check that users can't reach each other's data, with the database running:

```bash
npm run test:rls
```

To host your own copy, see [docs/DEPLOY.md](docs/DEPLOY.md). To work on the code, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Known issues

- **Email addresses aren't confirmed.** This lets judges sign up and start straight away, but someone could sign up with an address that isn't theirs.
- **There's no password reset.** A forgotten password can't be recovered from the app.
- **An item can be added twice.** If the connection drops after an item is saved but before the app hears back, the retry adds it again. Delete the extra one.
- **Other open devices don't update by themselves.** Refresh to see changes made elsewhere.
- **Login is slow to fail if Supabase is down.** It can take about 25 seconds to show an error.
- **Safari hasn't been tested yet.** We tested in Chrome and Firefox, and at phone and tablet sizes in Chrome.
