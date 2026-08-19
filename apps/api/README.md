# FootyIQ API

Real NestJS backend: Auth-ready structure, Football Data (API-Football),
Match Intelligence (the real AI Explainer, with a grounding validator —
not just a prompt), Matches, and Comparisons.

## Before you run it

This sandbox couldn't reach `binaries.prisma.sh` or `api.openai.com`, so
three things are written but genuinely unverified here — do these first:

```bash
cp .env.example .env
# fill in DATABASE_URL, API_FOOTBALL_KEY, OPENAI_API_KEY

npx prisma generate     # will work fine on your machine — only blocked in this sandbox
npx prisma migrate dev --name init
npx prisma db seed      # loads the two real matches used throughout planning
npm run start:dev
```

Every file that imports `@prisma/client` (the Prisma service, the match
context builder, the matches/comparisons services, the seed script) type-
checks against the *schema*, but I could not compile it against the
*generated client* here — do that check yourself with `npx tsc --noEmit`
after `prisma generate` succeeds, before trusting this in anything real.
Everything else (football-data module, the explainer service, the
grounding validator, confidence scorer, prompts, controllers, module
wiring) already passed a full type check in this sandbox.

## Test the real Explainer end to end

```bash
# after seeding, find the Medeama match's id via:
curl http://localhost:3000/matches

# then generate its insight for real — this makes an actual OpenAI call:
curl -X POST http://localhost:3000/matches/<id>/generate-insight
```

The Medeama match was seeded *with* events but *no* MatchStatistic rows
(matching what the real reporting we checked actually contained), and the
Arsenal match the same way — so both should come back as "Basic" or
"Medium" confidence, never "High," and neither insight should mention
possession, shots, or xG. If either one does, the grounding validator or
prompt needs work — that's a real thing to check, not a hypothetical.

## Where the grounding rule actually lives (in order of enforcement)

1. **`match-intelligence/match-context.builder.ts`** — the AI is only ever
   given this clean, narrow shape. Raw provider data never reaches it.
2. **`match-intelligence/prompts.ts`** — the system prompt states the
   rules explicitly (rules 1-7), including "say less rather than invent."
3. **`match-intelligence/grounding-validator.ts`** — checks the model's
   *actual output* against the *actual input* after the call returns. This
   is the part that doesn't just trust the model — it verifies
   `bestPlayerName` exists in the real event list, strips a `keyMoment`
   that has no event to back it, and flags stat language when `stats` was
   null. A prompt alone is not enough; models don't reliably follow
   instructions 100% of the time, and this is the backstop for that.
4. **`matches/matches.service.ts#generateInsight`** — refuses to generate
   anything for a match that isn't `FINISHED`, server-side. The mobile
   app already hides the button for this in the UI, but that's not
   enforcement — this is.

## Known real limitation, not yet solved here

The `checkDataAvailability` method on `ApiFootballService` exists because
API-Football's coverage is genuinely uneven for smaller leagues — this
code checks per-fixture rather than assuming, but it doesn't yet decide
*what to do* when Ghana Premier League or AFCON fixtures come back thin.
That decision (auto-generate a "Basic"-confidence insight anyway, vs. skip
generation and route to manual/editorial content instead) is a real product
call, not an engineering one — worth deciding explicitly before wiring
African Watch to this pipeline for real.

## Not built yet

- Auth module (Supabase/Clerk) — no login, no per-user data
- Redis caching / BullMQ job queue for scheduled data refresh
- Debate module, Facts module, Share Cards, admin dashboard
- The AI-generated comparison verdict (Comparisons endpoint currently
  returns raw stats only — see comment in `comparisons.service.ts`)


## What's new since the last round

- **Auth module is real**: `POST /auth/register`, `POST /auth/login`
  (bcryptjs hashing, JWT signing, 30-day expiry), and a guarded
  `GET /auth/me`. Self-contained — no Supabase/Clerk dependency, so it
  works the moment Postgres is up, no third-party account needed.
- **The mobile app now actually calls this API** for auth, match
  listing, and on-demand insight generation — see footyiq-mobile's
  README for how they're wired together.
