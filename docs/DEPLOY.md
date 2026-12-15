# Deploy

The app is live at **https://team-baraka-warmup.vercel.app**. Vercel runs the app and Supabase Cloud runs the accounts and database, both on free plans.

**Every merge to `main` updates the live site automatically.** The database doesn't update by itself. If a pull request adds a migration, the lead applies it before merging:

```bash
npx supabase db push --remote --dry-run    # shows what would be applied
npx supabase db push --remote              # applies it to the live database
```

Without `--remote`, the command changes your local database instead. A migration must also work with the code that's already live, because it goes in first.

## Set it up from scratch

1. **Create a Supabase project** on the free plan at [supabase.com](https://supabase.com/dashboard). Keep "Enable Data API" on, turn off "Grant API access to new tables automatically", and save the database password in a password manager.
2. **Set up sign-in.** Under Authentication > Sign In / Providers, turn off **Confirm email**. Then open **Email** and set the minimum password length to 8.
3. **Add the tables and privacy rules.** The project ref is the last part of the project's dashboard URL.

   ```bash
   npx supabase login
   npx supabase link <project-ref>
   npx supabase db push --remote
   ```

4. **Import this repository** at [vercel.com/new](https://vercel.com/new). Give Vercel access to this repository only, and skip the optional Supabase integration.
5. **Add two environment variables** in Vercel before deploying:
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://<project-ref>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the key that starts with `sb_publishable_`, under Project Settings > API Keys. Never use the secret key: it skips every privacy rule.
6. **Deploy**, then sign up on the live URL to check that it works.

`vercel.json` runs the app in Stockholm (`arn1`) because our database is there. If your Supabase project is in another region, pick the [closest Vercel region](https://vercel.com/docs/regions).

## Keep it running

Free Supabase projects pause after about a week without use. Until judging ends, someone should log in to the live site every couple of days.
