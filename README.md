# Rush Connect

Website and owner portal for Evelyn Rush Solutions, built by Team Alpha for the
CSC480 capstone.

- **Stack:** Next.js (App Router, TypeScript, Tailwind), Supabase (database,
  auth, file storage), Vercel (hosting)
- **Board:** GitHub Projects for this repo
- **Chat:** Team Alpha Discord

## Getting set up

You need [Node.js](https://nodejs.org) 20.9 or newer (the LTS download is fine)
and git.

1. Clone the repo and install packages:

   ```bash
   git clone https://github.com/AskTheBoomer/RushConnect.git
   cd RushConnect
   npm install
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

   Fill in the values. `.env.example` explains each one:

   - **Supabase URL and publishable key:** Supabase → **Project Settings →
     API Keys**. Never use the secret / service_role key here.
   - **Supabase secret key:** lets the server save inquiries and reviews. It
     goes only in `SUPABASE_SECRET_KEY`, in Vercel and your `.env.local`.
   - **Cloudflare Turnstile (bot check):** the file lists Cloudflare's test
     keys. The server rejects their tokens, so the inquiry and review forms
     can't be submitted from a local copy. They also can't be submitted on
     Vercel preview links; test form submissions on the production site.
   - **Resend (inquiry emails):** optional locally. Without it, inquiries are
     still saved and the missed email is logged.

   `.env.local` is ignored by git, so it never gets committed. Never paste
   keys into code, commits, or Discord.

   **Your local copy uses the live database.** Anything you save in the
   portal from `localhost` changes the real website.

3. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000. Pages reload as you save.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site locally |
| `npm run lint` | Checks code style and common mistakes |
| `npm run typecheck` | Checks TypeScript types |
| `npm run build` | Builds the site the same way Vercel does |

Run lint, typecheck and build before opening a pull request. The same checks
run automatically on every pull request.

## How we work: branches and pull requests

`main` is protected. Nobody pushes to it directly; all work goes through a
pull request.

1. Start from an up-to-date `main`:

   ```bash
   git checkout main
   git pull
   ```

2. Create a branch named for the work:

   ```bash
   git checkout -b feature/services-page
   ```

   Prefixes: `feature/` for new work, `fix/` for bug fixes, `docs/` for
   documentation, `test/` for tests.

3. Commit as you go with short messages that say what changed, then push:

   ```bash
   git add .
   git commit -m "Add services page layout"
   git push -u origin feature/services-page
   ```

4. Open a pull request on GitHub into `main`. In the description, say what
   changed and how to check it, and link the issue from the board.

5. Wait for the **CI** check to pass. Vercel also posts a preview link on the
   pull request, so you can see your change live before it merges.

6. Merge once the check is green, then delete the branch.

If `main` changed while you were working, run `git pull origin main` on your
branch, fix any conflicts, and push again.

## Database (Supabase)

The schema and access rules live in `supabase/migrations/`, numbered in the
order they were applied. `supabase/seed.sql` holds the site's starting
content (business details, page text and services) and no sample reviews or
inquiries. To set up a fresh Supabase project, run every migration in order in
**SQL Editor → New query**, then the seed.

A change to the live database goes in a new numbered migration, and the PR
says when to run it.

Access rules in short: visitors can read services, business info, page text,
photos and published reviews. They can never read inquiries or unpublished
reviews. Inquiries and reviews are saved only by the website's server, using
`SUPABASE_SECRET_KEY`, after the bot check and the submission limit pass. The
public key can't add them. Only the owner account can change anything else.

To confirm the rules hold, run:

```bash
npm run check:access
```

Every line should say PASS.

## Owner login

The owner logs in at a private address set by `ADMIN_LOGIN_PATH` in Vercel
(Settings → Environment Variables), and the portal is at `/admin`. The address
is not in the code because this repository is public; ask Bryan for it, and
don't post it in GitHub or Discord.

- Logged-out visitors who open `/admin` or `/login` see "page not found", and
  the site doesn't link to the login.
- If `ADMIN_LOGIN_PATH` is missing, the login is at `/login`, so the owner is
  never locked out. Locally, leave it empty and use `/login`.
- To change the address, change the setting and redeploy. The old address
  stops working.

Only an account listed in the `admins` table can see portal data. The portal
logs out after 30 minutes of inactivity.

In the portal the owner manages inquiries, reviews (publish, reject, respond,
unpublish, delete), services (add, edit, reorder, hide), business details,
page text and before-and-after photos.

## Search visibility

- `/robots.txt` lets search engines visit the site and points them to the
  sitemap. It lists nothing as off-limits, so it doesn't reveal the portal.
- `/sitemap.xml` lists the homepage, the site's one public page.
- The homepage has a title, description, canonical link, link preview
  (Open Graph) and business details for search engines (JSON-LD), read from
  the business information and services in the portal.
- The site address comes from `SITE_URL` if set, otherwise Vercel's
  production domain, so it follows the move to the owner's domain.
- After the owner's domain is live, add it to Google Search Console with her
  Google account and submit `/sitemap.xml`.

## Project layout

```
src/app/        pages and routes (each folder is a URL)
src/components/ sections of the public site and portal editors
src/lib/        shared helpers (Supabase clients, bot check, email)
supabase/       database migrations and starting content
scripts/        helper scripts (access check)
public/         static files such as images
.github/        automated checks (CI)
```

## Environments

| Where | Branch | URL |
| --- | --- | --- |
| Production | `main` | Vercel production URL |
| Preview | any pull request | link posted on the pull request |
| Local | your branch | http://localhost:3000 |
