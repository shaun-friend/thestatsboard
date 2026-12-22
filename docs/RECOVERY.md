# Rebuilding The Stats Board

This note lists everything that lives OUTSIDE the code and would have to be recreated if the Cloudflare account or a Pages project were lost. It holds names only, never values: PINs, tokens and salts are kept in a password manager (see "Keep safe elsewhere").

The code, tests and workflows are all in this repository. A rebuild is: recreate the Cloudflare pieces below, put the GitHub secrets back, run the workflows. Settings and data are not in GitHub, so restore them from a backup (see "Data").

## 1. Cloudflare (one Pages project for DEV, one for PROD)
- Pages project, name held in the GitHub variables `CF_PROJECT_DEV` and `CF_PROJECT_PROD`. Production branch `main`; deployed by the workflows (direct upload), not by Cloudflare Git.
- Custom domains: `thestatsboard.co.uk` on PROD, `dev.thestatsboard.co.uk` on DEV, plus the DNS records for them.
- Bindings (Project, Settings, Bindings). Names are exact, the code looks for them:
  - `SETTINGS`: a KV namespace (club settings, sign-in secret, short-lived items).
  - `DB`: a D1 database (settings documents, audit log, usage counts, pitch history, messages). Tables are created by the code on first use, so the database can start empty.
  - `USAGE`: an Analytics Engine dataset named `stats_board_usage` (visit counting). Optional: the Usage page says "not set up" without it.
- Environment variables / secrets (Project, Settings, Variables and Secrets):
  - `CLUB_PIN`, `FIXTURES_PIN`, `DEV_PIN`: the PINs for Admin, the Fixtures board and DEV.
  - `ENV_LABEL`: the label shown for the environment (differs between DEV and PROD).
  - Used by the usage page if set: `USAGE_SALT`, `CF_API_TOKEN`, `CF_ACCOUNT_ID`, `CF_KV_LABELS`.
  - Optional: `SESSION_SECRET` (otherwise one is generated and kept in KV), `PIN_DELAY_MS`.
  - Check each project in the dashboard for the exact list; this note was written from the code, not from the dashboard.

## 2. GitHub (repository Settings, Secrets and variables, Actions)
- Secrets: `CLOUDFLARE_API_TOKEN` (Account / Cloudflare Pages / Edit), `CLOUDFLARE_ACCOUNT_ID`, `RELEASE_TOKEN` (personal access token that can create tags).
- Variables: `CF_PROJECT_DEV`, `CF_PROJECT_PROD`.
- Branches: `main` is live, `dev` is under test. PROD only changes through "Deploy to PROD".

## 3. Data (not in GitHub)
Everything set in Admin is stored in KV and D1: our teams, TV rotation, pitch allocations and history, notices, sponsors and players, screens, games called off, the audit log and usage counts. A rebuild from GitHub alone starts with none of it. Take a backup from Admin (Backup, once built) and keep the file somewhere other than Cloudflare.

## 4. Rebuild steps
1. New Cloudflare Pages project(s); add the domains.
2. Create the KV namespace and D1 database; bind them as `SETTINGS` and `DB`; add the Analytics Engine binding `USAGE`.
3. Add the PINs and other variables.
4. Put the GitHub secrets and variables back.
5. Push to `dev` (deploys DEV), test, then run "Deploy to PROD".
6. Open Admin and load the latest backup.

## Keep safe elsewhere (password manager, not here)
The three PINs, the Cloudflare API token, the GitHub release token, the usage salt, and the latest data backup file.
