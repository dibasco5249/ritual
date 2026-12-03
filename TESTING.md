# Verification and QA

`npm test` runs pure ranking/state tests, React Native Web component tests, integration boundary tests, and embedded PostgreSQL migration/RLS tests. `npm run typecheck` covers app, scripts and tests; Deno Edge Functions are separate and require Deno/Supabase staging validation. The attempted Deno check could not fetch npm dependencies in this environment. `npm run lint` checks app code. `npx expo-doctor` verifies SDK configuration. `npm run export:ios` produces a Hermes JavaScript/assets bundle, **not** a signed IPA or evidence that Xcode compilation succeeds.

## Reproducible browser smoke

```sh
npx playwright install chromium
npx expo export --platform web --output-dir web-dist
npm run test:e2e
```

The script starts a local static server on port 4173 and exercises fresh onboarding → three bottles → context → recommendation → wear → rating → DNA → reload persistence → add fragrance → discovery unknown-price handling → scan fallback → community empty state → history deletion → local data deletion. It captures actual screenshots at 390×844 into `evidence/`. Browser validation does not replace native iOS QA.

## Real device and staging release checklist

- Fresh install, no credentials, offline onboarding; relaunch preserves wardrobe and ratings.
- Add, favorite, edit details, remove a bottle; history remains readable.
- Search accent and typo variants; add a custom scent; test empty results.
- Cold evening vs hot office context; indoor override; excluded families; gentle mode; gym fragrance-free; residual scent warning.
- Log a wear twice intentionally; prevent accidental duplicate save on one screen. Rate/edit rating and verify profile count does not inflate.
- Collection coverage before/after a fresh bottle; budget filters never fabricate prices.
- Email OTP delivery, invalid/expired code, session persistence and logout isolation.
- Native Apple login: nonce, correct audience, cancelled sign-in, authorization-code exchange, token storage and revocation.
- Two accounts cannot read/write each other's records. Direct REST writes to catalog/aggregate/token tables fail.
- Two devices produce a backup revision conflict; local export preserves unsynced work before restore.
- Account deletion removes server rows and local account cache; simulated network/Apple failure preserves retryable local state.
- Camera/photo denial, no upload before consent, unavailable AI provider, timeout, uncertain candidates, confirmation and manual correction.
- Vision output schema validation, payload/rate limits, malformed JWT and provider error handling.
- Approved affiliate HTTPS link and disclosure; no auto-open, no fake price, expired offer behavior.
- Notification categories: permission denied, daily toggle idempotency, wear reminder after log, reapply reminder, cancellation after history deletion/logout.
- Share PNG on iPhone; inspect contents and deletion of exported temporary file.
- VoiceOver order/labels, maximum practical Dynamic Type, 320/375/390/430 point widths, light/dark, reduced motion and keyboard scrolling.
- Device background/foreground, low storage, corrupted persistence recovery and intermittent network.
- Final App Store screenshot capture and privacy-manifest verification on the signed release candidate.

## Remaining limits

No credentials were supplied, so cloud HTTP endpoints and paid/approved providers are not live-tested. Embedded SQL tests omit the trigram index extension but execute the actual access policies and transaction functions. Native signed builds, hardware permissions, push delivery, image-provider inference and actual Apple review require external setup. Results are recorded in `docs/DELIVERY.md` and the generated evidence files rather than claimed from scaffolding alone.

## Fragrance search verification — October 12, 2026

RITUAL 1.3.0: typecheck and lint passed; 83 tests passed. Web and iOS production bundles exported successfully. The browser smoke test passed the complete onboarding, wardrobe, wear, rating, persistence and deletion flow, plus LV alias search and separate Dior variants, with no runtime errors. Screenshots are in evidence/13-fragrance-search.png and evidence/14-fragrance-variants.png.

The included library contains 62 official-brand-linked identities, 40 with recorded notes. Unknown details remain empty. Provider tests use fixtures; the Supabase function has not been deployed and real OpenAI research has not been exercised because service accounts are not connected. Follow FRAGRANCE-SEARCH-SETUP.md and perform its live acceptance checks before enabling lookup. An iOS JavaScript bundle export is not a signed installation or a physical-device test.
