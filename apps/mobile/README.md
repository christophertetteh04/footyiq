# FootyIQ — Mobile

Real Expo + React Native + TypeScript app. This version is genuinely wired
to the real footyiq-api backend — real registration/login, real match
data, real on-demand AI insight generation. It is not two disconnected
scaffolds anymore.

## Run it

1. Get `footyiq-api` running first (see its own README) — Postgres up,
   `.env` filled in, `npx prisma migrate dev`, `npx prisma db seed`,
   `npm run start:dev`.
2. In dev, the app will infer the API host from Expo when
   `expo.extra.apiBaseUrl` is left as `localhost`:
   - iOS Simulator: `http://localhost:3000` works as-is
   - Physical device via Expo Go: the app uses the same LAN host Expo is
     serving from, e.g. `http://192.168.1.20:3000`
   - Production/EAS builds still need `expo.extra.apiBaseUrl` set to a real
     deployed API URL
3. `npm install`
4. `npx expo start`

## What's real now vs. last round

- **Auth is real**: Register/Login screens call the real `/auth/register`
  and `/auth/login` endpoints, store the JWT in `expo-secure-store`, and
  restore the session on relaunch via `/auth/me`. `App.tsx` gates the
  entire app behind this — no token, no access to the tabs.
- **Home and Matches fetch real data** from `GET /matches` via
  `useApiMatches` (`src/hooks/useApiMatches.ts`). If the API is
  unreachable, the app falls back to the same sample matches as before —
  visibly, with a banner, not silently.
- **Match Insight is genuinely live.** Opening a finished match with no
  insight yet shows a real "Generate Insight" button. Tapping it calls
  `POST /matches/:id/generate-insight` — the actual Context Builder →
  OpenAI → Grounding Validator pipeline runs for real, and whatever comes
  back (or whatever error comes back — thin data, no API key, match not
  finished) is what you see. Nothing here is canned.
- **Sign out is real** — clears the stored token and drops you back to
  Login.

## What's still sample / not wired

- Compare, Debate, and African Watch screens are unchanged from the
  previous round — still local sample data. The backend doesn't have
  those modules yet (see footyiq-api's README "Not built yet" section).
- Favourite teams/players on Profile are still static — no
  `user_favourite_teams` endpoint yet.
- No push notifications.

## If something doesn't connect

`ApiError` messages from the backend surface directly in the UI (login
errors, generate-insight failures) rather than being swallowed — if
something's wrong, you'll see the real reason, not a generic failure.
