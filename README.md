# RITUAL — a personal scent ritual

A native React Native / Expo iPhone app with a working offline core loop, a private Supabase backup implementation, deterministic fragrance ranking, and backend service adapters. The RITUAL identity is centralized in `src/config/brand.json`. The name has **not** been cleared for trademark or App Store use.

**Status:** development V1 implementation. This is not an App Store-approved product or a signed iOS binary. Native device validation, real catalog rights, service setup, legal documents and store submission remain required. Read `docs/DELIVERY.md` for the tested scope and limitations.

## RITUAL 1.1 daily features

See **START-HERE.md** for the current delivery and Windows launcher. Onboarding now supports unlisted colognes. Optional approximate-location or city weather powers current/evening suggestions without an account. Daily settings include morning/evening times, wear rating reminders and scent checks. Notification scheduling is local to the phone and requires native permission. Open-Meteo free weather is for development/noncommercial use; confirm commercial provider terms before release.

## Start on your computer

Install Node 22.13+ (Node 24 used here), then:

```sh
npm ci
cp .env.example .env
npm start
```

No keys are required for local mode. On Windows PowerShell, use `Copy-Item .env.example .env`. A Mac is not required to run Metro or use EAS cloud builds.

For the desktop verification surface: `npm run web`. This renders the same React Native components with React Native Web; the deliverable is a native Expo project, not a WebView wrapper.

## Try it on your iPhone

1. Install the compatible Expo Go app from the App Store, if it supports this project's SDK 57, or use a development build below.
2. Start `npx expo start --go` on your computer. Keep your phone and computer on the same Wi-Fi.
3. Scan the QR code with your iPhone camera. If your network blocks local connections, use Expo's tunnel mode after installing its required tunnel dependency.
4. Tap **Explore labeled demo** in development, or complete onboarding and add your own bottles.
5. Today → See my scent ritual → Wear this today → Journal → Rate this wear → My DNA.

Apple sign-in, native notifications and release-like permission behavior must be checked in a real development build, not inferred from web or Expo Go tests.

```sh
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --profile development --platform ios
npx expo start --dev-client
```

Set the EAS project ID and a unique bundle identifier first. Follow EAS device registration and provisioning prompts, install the resulting development build on your registered iPhone, then open the Metro QR code.

## Environment and accounts

| Value                            | Where                          | Needed for                                       |
| -------------------------------- | ------------------------------ | ------------------------------------------------ |
| `EXPO_PUBLIC_SUPABASE_URL`       | App `.env` / EAS               | Auth, explicit backup, offers, cloud services    |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY`  | App `.env` / EAS               | Publishable Supabase client access; RLS required |
| `EXPO_PUBLIC_EAS_PROJECT_ID`     | App `.env` / EAS               | EAS project identity                             |
| `APP_BUNDLE_ID`                  | App config environment         | Unique Apple identifier                          |
| `EXPO_PUBLIC_VISION_ENABLED`     | App environment; default false | Exposes connected image analysis                 |
| `WEATHER_ENABLED`                | Supabase secret; default false | Enables Open-Meteo adapter after terms review    |
| `VISION_API_KEY`, `VISION_MODEL` | Supabase secrets only          | Optional image understanding                     |
| Apple and encryption secrets     | Supabase secrets only          | Native Apple auth exchange and revocation        |

Create Expo/EAS, Apple Developer and Supabase accounts. Image recognition requires a provider account. Live commercial weather requires a suitable license/provider. Affiliate commerce requires retailer approval and verified offers; no approval or commission relationship is implied.

Never put the Supabase service-role key, Apple P8 key or AI secret in `EXPO_PUBLIC_*` variables.

## Backend setup

```sh
npx supabase init # only in another clone without the supplied config; skip here
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
npx supabase functions deploy weather
npx supabase functions deploy analyze-image
npx supabase functions deploy apple-token
npx supabase functions deploy delete-account
```

For an isolated local Supabase environment with Docker: `npx supabase start` and `npx supabase db reset`. Seed data is illustrative and unapproved. The mobile app includes its own labeled seed catalog for local testing. `npm run seed:generate` regenerates SQL from the TypeScript catalog.

In Auth settings, enable email OTP and change the email template to include `{{ .Token }}`. Configure production SMTP, delivery limits and abuse controls. Enable Apple with the native bundle ID. Configure the Apple secrets described in `APP_STORE_SUBMISSION.md` before using Apple sign-in. Edge Functions deliberately verify bearer tokens with `auth.getUser`; their gateway JWT check is disabled to support current key types, **not** to permit anonymous requests.

Backup is explicit. Sign in, then use Profile → Back up now. Loading a cloud backup replaces local account data after confirmation. Guest and authenticated collections are intentionally isolated; export before switching. There is no silent multi-device merge.

## Repository

```
app/                     Expo Router native routes and tabs
src/components/          Accessible reusable design system
src/screens/             Onboarding + 18 app screens
src/domain/              Types, validation, scoring, state transitions
src/data/                Labeled illustrative catalog
src/state/               Local persistence + account partitioning + backup
src/services/            Auth, weather, vision, commerce, notifications, sharing
supabase/migrations/     Tables, RLS, transaction functions, rate limiting
supabase/functions/      Authenticated Edge Functions, Apple revocation
scripts/                 Import, seed, release gates, browser smoke tests
assets/                  Original code-drawn app mark, icon, splash
tests/                  Engine, UI, integration and database policy tests
docs/                    Delivery report, original brief, release gates
```

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run export:ios
npm run export:web
npm run test:e2e
```

See `TESTING.md` for what each check proves and what it does not. `npm run release:check` deliberately fails until the release gates have been completed. Production EAS builds invoke the same gate.

## Product metrics

Analytics is a no-op until consent, a provider and a data-retention policy are configured. Define activation as users adding at least three bottles. North Star candidate: rated wears per active user, excluding demo data. Track D1/D7/D30 retention by eligible cohort, recommendation request/view/accept rate, average subsequent rating, repeat wears, collection-gap views, product and affiliate CTR, attributable conversions where actually known, combinations created, and share-card exports. Do not equate affiliate clicks with purchases or self-reported compliments with independently verified outcomes.

## More detail

- `ARCHITECTURE.md`, `DATABASE.md`, `RECOMMENDATION_ENGINE.md`
- `AI_SERVICES.md`, `PRIVACY.md`, `AFFILIATE_SYSTEM.md`, `ANALYTICS.md`
- `TESTING.md`, `APP_STORE_SUBMISSION.md`, `ROADMAP.md`
- `docs/DELIVERY.md`: concise handoff, implemented vs connected vs deferred
