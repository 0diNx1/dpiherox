# DPIHEROX

Cybersecurity community forum. Next.js (App Router), TypeScript, Tailwind CSS, Supabase.

## Supabase setup
1. Create a **new** project.
2. Apply the database. Easiest: paste all of `supabase/database.sql` into the SQL Editor, run it once and skip the commands below. Otherwise apply the migrations with the CLI:

       npx supabase init        # once; keeps supabase/migrations
       npx supabase login
       npx supabase link --project-ref YOUR_REF
       npx supabase db push

   If you already applied some files in the SQL Editor, run only the remaining ones there, in order. Do not mix that with `db push`.
3. Authentication > URL Configuration: Site URL `http://localhost:3000`, redirect URL `http://localhost:3000/**`.
4. Email provider: keep email confirmation on, minimum password length 10.

## Run locally
    npm install
    cp .env.example .env.local    # fill in your values
    npm run dev

## First admin
Register, confirm your email, then in the SQL Editor:

    update public.profiles set role='admin' where username='YOUR_USERNAME';

## Deploy to Vercel
1. Push to GitHub. Check that `.env.local` is not committed.
2. In Vercel, import the repository (preset: Next.js).
3. Add the three variables from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
4. Deploy. If you change a `NEXT_PUBLIC_` variable later, redeploy.
5. In Supabase, set Site URL to the production URL and add `https://YOUR_DOMAIN/**` to the redirect URLs.
6. Configure custom SMTP. The built-in sender is for testing only.

## Check after deploying
Register and confirm, reset a password, post with an image, comment, vote, report, then moderate it at `/admin`.

## Database tests (throwaway local Postgres only)
    createdb dpi_test
    psql -d dpi_test -v ON_ERROR_STOP=1 -f tests/stubs.sql $(printf ' -f %s' supabase/migrations/*.sql) -f tests/rls.sql

Every result line should start with PASS. The stubs create roles, so use a fresh cluster.

## Not implemented
- shadcn/ui (the interface uses plain Tailwind)
- Email address change, unread badge, CAPTCHA
- Removal of orphaned uploads and EXIF metadata
- Voting-ring detection; rate limits for tags and uploads
- Script restrictions in the Content Security Policy
- Footer social links: add them in `src/components/layout/footer.tsx`

## Before going public
Free-tier limits apply to Supabase (idle projects can be paused). Vercel's Hobby plan is for non-commercial use.

## Local Supabase (Docker, no cloud project)
    npx supabase init
    # in supabase/config.toml: site_url = "http://localhost:3000",
    # additional_redirect_urls = ["http://localhost:3000/**"],
    # and under [auth.email]: enable_confirmations = true
    npx supabase start      # applies the migrations; do not run database.sql
    npx supabase status     # URL and publishable key for .env.local
    npm run dev

Test emails: http://127.0.0.1:54324. Database dashboard: http://127.0.0.1:54323.
