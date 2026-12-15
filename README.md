# Blueprint for a Life

A video-game-style character builder for young men, ages 13 and up. He ranks what matters, watches a portrait come into focus, and leaves with a one-year plan he can keep tracking after he logs out.

The questions, scoring, careers, year-plan library, and PDF writer follow the original single-page prototype. Accounts, the saved plan, and the return check-in are new.

## Why Netlify Database

The app stores users, sessions, answers, plans, and task completions, and it has to answer questions like "what is due today?" Postgres fits that. Netlify Database is Netlify's managed Postgres: the schema lives in `netlify/database/migrations`, and Netlify applies it on deploy.

Netlify Blobs is a key-value store. It would work for a single JSON document per user, but login lookups, unique usernames, expiring sessions, and "mark this week's workout done without erasing last week's" are much safer with rows, constraints, and transactions. Blobs stays the right place for files. These character images are ordinary static files in `public/`, not blobs and not a sprite sheet.

Locally, if `NETLIFY_DB_URL` and `DATABASE_URL` are both unset and you are not on a hosted deploy, the API falls back to a JSON file at `.data/store.json` so `netlify dev` works before a database exists. A hosted deploy without a database URL returns 503 instead of pretending that data will stick.

## Auth

Only a parent or guardian who is 18 or older can create an account. The child joins with an invite link or code and sets his own username and password. He must be 13 or older. A direct signup under 18, and any signup or invite under 13, is refused and nothing is stored.

A parent can invite several children and can add a second parent or guardian. Every child page checks that link on the server. Parent A cannot open Parent B's child.

Accounts that already existed before this change are migrated in place. If `age_at_signup` is 18 or older, the account becomes a parent. If it is 13 to 17, it stays a child account with its own login and can be linked later by inviting that same email. No rows are deleted.

The public homepage is `/`. Logged-out visitors land there. Log in is `/login`. Sign up is `/signup`. A signed-in parent still opens the parent portal, and a signed-in teen still opens his dashboard or builder.

Sign up, on the page, asks for a name, an email, a password, and a date of birth. The date of birth is only collected there, so the server can check that the new account is 18 or older. Log in asks for email and password only, plus a forgot-password link. A login request that includes a birthday, a date of birth, or an age is refused and does not start a session. The API still accepts an integer age on signup for the same 18+ check. The website does not show that field.

A child who accepts an invite still chooses his own username and password. He logs in later with the email on that invite. He is not asked for a birthday at login. His age was taken when he was enrolled.

- Passwords are hashed with Node's `scrypt` and a random salt. The hash is stored. The password is not.
- A login creates a random session token. The cookie holds the token. The database holds only its SHA-256 hash. The cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` when the request arrived over HTTPS. Sessions last 90 days.
- Age is checked before any row is written. Under 13 gets a refusal and nothing is stored. The users table also rejects an age under 13. A direct signup under 18 is refused the same way.
- The age check uses the UTC calendar date. A birthday that is today in UTC counts as that age.

Email verification, password reset, and Accountability reminders use the same mail adapter. Resend is the default sender when `RESEND_API_KEY` is set. With no key, messages are logged in `family_mail` and not delivered.

The life map is its own page at `/map`. There are two maps, young men and young women, with the same stages. Shared decisions keep their ids. The women's map has its own ids where the content differs. A child is placed from enrollment gender (parent-entered, child-confirmed). Missing or other gender stays on the young men's map until a parent chooses one in the portal. `/map?for=young-women` opens the women's map. Logged-out visitors get the public map and can toggle. A signed-in child sees their plan on their own map. The explanation, including how to read the map, each category, the two maps, the research basis, the parent guide, and privacy, is markdown under `content/docs` and is served at `/docs`.

## What the AI check-in does

The first session is onboarding: nine questions (name, gender, school stage, state or region, city/town/rural, interests, abilities, what he wants to grow, and how faith should show up). Age was already collected at signup. Those answers change wording and nudge career and plan recommendations. They do not rewrite the 21 ranking questions.

Every later login sets a flag on that new session. Before the dashboard, the server asks Netlify AI Gateway for about five new questions. The model sees age, onboarding, class title, top traits, top careers, plan progress, and past questions. It does not see the password or the raw birth date. Questions prefer the same stack-rank format. Short answers and 1–5 scales are allowed when ranking does not fit.

The questions are whatever the model writes for that person. They are not picked from a list in the repo. If the call fails, or the reply is unusable, the app says so and lets him continue. It does not substitute canned questions.

After he answers, a second call reads the answers and may adjust trait weights, career ranking, and plan suggestions, with a short explanation of what changed and why. The full question and answer are stored. If an answer looks like a crisis, it is stored, it is not sent to the model, and the screen points him to a parent, a trusted adult, or 988. Nothing harmful is written into the plan.

Provider and model come from environment variables. On Netlify, leave the provider keys unset so AI Gateway can inject them.

## Architecture

```text
Browser (Vite + React + TypeScript)
  character builder, year-plan editor, PDF, dashboard
        │  cookie session, /api/*
        ▼
Netlify Function  netlify/functions/api.ts
  auth, blueprint, plan, tasks, refinement
        │
        ├── src/domain     scoring, careers, plan text, PDF (no secrets)
        └── Postgres       Netlify Database in production
                           .data/store.json only for local dev without a URL
```

`src/domain` is shared by the UI, the function, and the tests, so a saved task is the same line the screen is showing.

## Data model

| Table | What it holds |
| --- | --- |
| `users` | Login, password hash, birth date or age at signup, onboarding answers |
| `sessions` | Hashed token, expiry, whether this login still owes a check-in |
| `blueprints` | The 21 rankings and the wizard position |
| `qa_history` | Onboarding, finished ranking questions, and every refinement question and answer |
| `adjustments` | Trait, career, and plan changes from a check-in, plus the explanation |
| `plans` | The five chosen categories and the ‹ › / checkbox state |
| `tasks` | Goals, quarterly benchmarks, monthly focus, and weekly and daily routines |
| `completions` | Done or not. One-shot items use an empty period. Weekly items use the Monday of that week. Daily items use the date |
| `refinements` | One open round of model-written questions, then the answers |

Weekly and daily rows are templates. Completing one records that week or that day. Saving the plan again updates the wording and keeps completions for lines that are still selected.

## Run it locally

Requires Node 22.12 or newer.

```bash
npm install
npx netlify dev
```

Open the URL Netlify prints (port 8888 by default). `npm run dev` starts only the Vite site. The API, including login, is the function, so use `netlify dev`.

Without a database URL, accounts are stored in `.data/store.json`. That file is gitignored. To point local dev at Postgres, set `NETLIFY_DB_URL` or `DATABASE_URL`. A recent Netlify CLI can also start a local database for a linked site.

```bash
npm test
npm run build
```

## Deploy on Netlify

Do this in the Netlify UI after the pull request is merged. Nothing in this repo deploys itself.

1. In Netlify, choose **Add new project** → **Import an existing project**, and pick this GitHub repository.
2. Leave the build settings on what `netlify.toml` already sets: build command `npm run build`, publish directory `dist`, functions in `netlify/functions`, Node 22. Netlify runs `npm ci` from the lockfile.
3. Enable **Netlify Database** for the site. Installing `@netlify/database` is what tells Netlify to provision it. You can also create it under **Project configuration → Data & storage → Database**. On the first production deploy, Netlify applies `netlify/database/migrations/20261210000000_init.sql` before the site is published. If that migration fails, the deploy does not go live.
4. Turn on **AI features** for the team (a credit-based plan). That is the AI Gateway. Do not add your own `OPENAI_API_KEY` unless you want to bypass the gateway and bill that key directly. Netlify will not override a key you set.
5. Optional environment variables, under **Project configuration → Environment variables**:
   - `AI_PROVIDER` — `openai` (default), `anthropic`, or `gemini`
   - `AI_MODEL` — default `gpt-4o-mini`. Set this if the gateway expects a different model id.
   - `AI_API_KEY` and `AI_BASE_URL` — only if you are not using the injected gateway credentials
6. Deploy, or merge to the production branch and let the automatic deploy run.
7. Open the site, create a parent account age 18 or older, invite a child who is 13 or older, and fill in the guidance survey. The child accepts the link, confirms his details, and ranks the blueprint.
8. In Resend, add and verify the sending domain (the DNS records Resend shows you). Create an API key. In Netlify, set `RESEND_API_KEY`, `EMAIL_FROM` to an address on that domain, `EMAIL_PROVIDER=resend`, and `APP_URL` to the live site URL with no trailing slash. Until the key is set, mail stays in dry-run and is stored in `family_mail`.
9. Scheduled functions: `netlify.toml` sets `accountability-schedule` to `0 * * * *` (hourly). After deploy, open **Project configuration → Functions** and confirm that scheduled function is listed. It runs on the published site. A reminder goes out only when the child's local hour matches the saved time, his email is verified, and Accountability is not paused.

Deploy previews get their own database branch. Those branches can contain real accounts, and preview URLs may be reachable by anyone with the link.

## Environment variables

See `.env.example`. The repository has no secrets.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NETLIFY_DB_URL` | Injected by Netlify Database | Postgres connection string |
| `DATABASE_URL` | No | Alternate local Postgres URL |
| `AI_PROVIDER` | No | `openai`, `anthropic`, or `gemini`. Default `openai` |
| `AI_MODEL` | No | Model id. Default `gpt-4o-mini` |
| `OPENAI_API_KEY`, `OPENAI_BASE_URL` | Injected by AI Gateway | Used when `AI_PROVIDER=openai` and you did not set your own |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_BASE_URL` | Injected when that provider is selected | Anthropic through the gateway |
| `GEMINI_API_KEY`, `GOOGLE_GEMINI_BASE_URL` | Injected when that provider is selected | Gemini through the gateway |
| `AI_API_KEY`, `AI_BASE_URL` | No | Explicit overrides for any provider |
| `BFM_DATA_FILE` | No | Local JSON path. Default `.data/store.json` |
| `APP_URL` | Yes, in production | Public site URL used in email links |
| `EMAIL_PROVIDER` | No | `log` (default when no key) or `resend` |
| `EMAIL_FROM` | Yes, to send | From address on your verified domain |
| `RESEND_API_KEY` | No | Resend API key. Empty means dry-run |

## Tests

```bash
npm test
```

Vitest covers ranking math (including the 3/2/1/0 weights and the 32-career split between a tech-leaning sheet and a ranch-leaning sheet), the age gate and session cookie, saving a plan as tasks, completing and uncompleting them, keeping a completion when a line is edited, and the rule that a failed model call does not invent questions.

## Known limitations

- Password reset and email verification send only when Resend is configured. Otherwise they are logged.
- A parent survey is guidance. The child never receives the raw text. Confirmed goals are visible, with a note that a parent added them.
- Hosted API calls need Netlify Database. Without it they return 503.
- The check-in needs a working AI Gateway (or a key you set). A failed call skips the check-in for that login. It does not fall back to a written list of questions.
- A check-in is asked on a new login after onboarding, not on every refresh of a session that is already open. An unfinished round stays open until it is answered.
- "Today" trusts the browser's date only when it is within 36 hours of the server's UTC date.
- The year plan is dated 2027. Routines can be checked off as soon as the plan is saved. Dated goals use their 2027 due dates.
- Career percentages are relative to this list of 32 careers. They are not a prediction.
- Marking faith as private ranks those goals lower. It does not delete faith from the question set or the virtue list.
- The local JSON store is one machine, one process. It is not the production database.
