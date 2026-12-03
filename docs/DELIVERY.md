# Accord development V1 — delivery

## 1. What was built

A native Expo/React Native TypeScript application with five main tabs and additional native routes. The working local experience includes onboarding, wardrobe search/add/remove/favorites/custom bottles, context and outfit tags, deterministic scent/layering recommendations, conservative application guidance, wear logging, ratings, Scent DNA, wardrobe coverage, Next 5, history, private combinations, personal analytics, export, deletion and corrupted-storage recovery.

The interface uses warm ivory, plum accents, serif editorial headings, original bottle illustrations and light/dark themes. Brand identity is in `src/config/brand.json`; palette primitives are in `src/components/ui.tsx`; original code-drawn icon assets are under `assets/`. No proprietary bottle photography was copied.

## 2. Repository structure

- `app/`: Expo Router layouts and native routes.
- `src/screens/`: actual screen implementations.
- `src/components/`: shared text, cards, buttons, chips, fields, bottle illustrations and error handling.
- `src/domain/`: pure engine, models, validation and state transitions.
- `src/state/`: account-partitioned persistence and explicit backup/restore.
- `src/services/`: Supabase auth and provider adapters.
- `supabase/`: SQL schema, RLS, transaction functions, seed and authenticated Edge Functions.
- `tests/`, `scripts/`, `evidence/`: tests, tooling, actual QA screenshots and results.
- Root Markdown documents: architecture, database, scoring, AI, privacy, commerce, metrics, QA and submission instructions.

## 3. Run locally

Unzip, open a terminal in `accord`, install Node 22.13+ and run:

```sh
npm ci
npm start
```

No keys are required for the local core. For a desktop view use `npm run web`. The attached source includes the dependency lockfile; it excludes node_modules and generated build output.

## 4. Run on your iPhone

Use a compatible Expo Go with `npx expo start --go` and scan the QR code, or create an EAS development build using `npx eas-cli@latest build --profile development --platform ios`, then run `npx expo start --dev-client`. You can develop from Windows. Apple auth, notifications and release-like native permission behavior need a real provisioned development build. Detailed commands and provisioning steps are in `APP_STORE_SUBMISSION.md`.

## 5. Environment variables

Copy `.env.example` to `.env`. Public app values: Supabase URL/client key, EAS project ID, bundle ID and optional vision-enable flag. Private server values: AI key/model, weather-enable flag, Apple team/key/client/P8 values and a token encryption key. Service secrets never go into the mobile bundle. See README's environment table.

## 6. External accounts and approvals

Expo/EAS, Apple Developer and Supabase are needed for connected iOS release. Image understanding needs a provider account and data-handling review. Live weather needs suitable commercial rights. Affiliate offers require approval from Dossier or other retailers plus verified links. Name/trademark, support contact and public legal documents need owner decisions and review.

## 7. Working local vs connected vs future

| Area | Delivery status |
|---|---|
| Wardrobe → recommendation → wear → rate → DNA | Working locally; automated flow passed |
| Context, coverage, Next 5, private combos, journal | Implemented locally |
| Persistence and recovery | Implemented; reload and corrupt-data recovery tested |
| Catalog | 16 clearly labeled illustrative profiles; original fictional profiles plus named examples; no verified prices |
| Demo history | Explicit development-only option; never fake live community history |
| Auth and private cloud backup | Implemented adapters/schema; requires Supabase setup and staging validation |
| Apple login and deletion revocation | Implemented code; requires Apple secrets and physical-device validation |
| Weather and image analysis | Implemented optional adapters/functions; disabled/unavailable without setup |
| Notifications and share PNG | Native implementations; device validation remains |
| Affiliate links | Validated HTTPS adapter and disclosed offer UI; no real retailer agreements or live offers configured |
| Community charts | Filters and secure aggregate architecture; genuinely empty until an opt-in pipeline exists |
| Sponsorship / public social / remote analytics | Architecture or extension points, not active features |

## 8. Validation and known limitations

- 37 automated tests passed across recommendation/state behavior, UI controls, provider boundaries and database security.
- TypeScript strict check and lint passed.
- Expo Doctor: 21/21 checks passed.
- Native iOS Hermes bundle export passed. This is not an Xcode build or signed IPA.
- Web export and automated 390×844 end-to-end flow passed with no runtime errors.
- SQL access tests executed migrations in embedded PostgreSQL, omitting only the optional trigram extension/index. Cross-user reads, privileged writes, stale revisions and deletion cascades were tested.
- Browser smoke covered onboarding, wardrobe, outfit/context, recommendation, wear, ratings/DNA, reload, discovery, scan fallback, empty community and deletion. Corrupt local data is preserved until explicit reset.
- Edge Function Deno type-check was attempted but dependency fetching was blocked by the environment's network connection. The actual hosted HTTP functions, Apple exchange/revocation and external providers were not exercised.

Remaining technical scope includes automatic incremental sync, guest-account merging/import, a licensed production catalog and seed removal, richer recommendation learning, public community aggregation/moderation, complete leaderboard modes, large-catalog pagination, and operational dashboards. Current cloud backup is explicit and revision-protected, not automatic multi-device sync. Manual context is the default; weather is not silently detected. Raw photos are not stored in records, but provider retention and OS temporary caches need final review.

**This is a runnable development implementation, not a claim that every item in the long product brief is production-complete.** External service integration, physical-device QA, data licensing and store review are real remaining work. Those boundaries are documented and the production build gate prevents accidental submission of this unconfigured version.

## 9. Exact next steps for TestFlight

1. Choose the final identity/bundle ID; create Apple, Expo and Supabase projects.
2. Apply migrations, configure email/Apple auth, deploy functions and set secrets.
3. Replace illustrative seed data with permitted production catalog data and remove seed fallback.
4. Publish reviewed privacy/terms/support pages and update the app's Legal screen.
5. Build a development client and execute the physical-device/staging checklist, including deletion.
6. Complete each `docs/release-gates.json` item based on evidence and set required environment values.
7. Run `npm run release:check` and `npx eas-cli@latest build --platform ios --profile production`.
8. Create the matching App Store Connect app and run `npx eas-cli@latest submit --platform ios --profile production --latest`.
9. Wait for processing, complete compliance prompts, add testers and test the processed build in TestFlight.

## 10. Exact next steps for App Store submission

After TestFlight validation, capture final iOS screenshots; finish description, subtitle, keywords, category, age rating, support/privacy URLs and privacy labels; add reviewer instructions and a working review path; select the tested build; resolve App Store Connect warnings; submit for review and choose your release timing. Full operational details and official references are in `APP_STORE_SUBMISSION.md`. No submission or publishing has happened.

## 11. Next ten product priorities

1. Validate ranking quality using real rated wears.
2. Expand/clean the licensed catalog and bottle variants.
3. Add incremental cloud sync and guest import.
4. Learn context-specific preferences with adequate sample sizes.
5. Connect approved retailer/sample offers and verified pricing.
6. Improve bottle recognition with OCR and candidate retrieval.
7. Build opt-in community, fraud controls and moderation.
8. Launch statistically sound seasonal/occasion charts.
9. Refine share cards, onboarding and reminder timing.
10. Build trusted operator tools for catalog/campaign quality.
