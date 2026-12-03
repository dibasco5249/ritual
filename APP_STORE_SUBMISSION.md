# iPhone, TestFlight and App Store handoff

The source is prepared for Expo/EAS, but no Apple account, provisioning, signed IPA, TestFlight upload or App Store submission has been performed. Production builds are deliberately blocked by `docs/release-gates.json` until the release work is verified.

## 1. Identity, accounts and ownership

Start with `IOS-START.md` for a standalone private iPhone installation using the existing preview profile. Confirm rights to the RITUAL name and mark for your intended territories and store listing. Create/choose the legal operator and support email. Apple membership is awaiting activation; the existing Expo project is ritual77/ritual. Cloud account features additionally need Supabase setup. Confirm the prepared bundle ID `com.ritual77.ritual` during Apple signing and make it match Apple, Expo and any Supabase Apple provider configuration. The verified Expo project ID is already recorded in src/config/project.json.

The app is iPhone-only in this config. A separate Android release is not validated. Version is 1.2.0; EAS auto-increments production build numbers. RITUAL icon and splash assets are included. Approve brand assets before final review.

## 2. Backend and secrets

Apply migrations, configure Auth email OTP templates and production SMTP, deploy functions and test their auth protections. Enable native Sign in with Apple for the app identifier and configure Supabase's Apple audience. Create an Apple Sign in key, then set `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` and a base64 32-byte `TOKEN_ENCRYPTION_KEY` as server secrets. Generate encryption bytes using a trusted local cryptographic tool; never commit them.

Set client `.env`/EAS public variables from `.env.example`. No service-role or AI key may be exposed to the app. Run Apple sign-in on a physical device and verify the authorization-code exchange stores a revocable encrypted token. Test account deletion through the actual UI; verify token revocation and database cascades. If a token was not stored, retry Apple sign-in before deletion. Do not launch Apple login with a broken revocation path.

Live weather currently uses Open-Meteo for development/noncommercial use; confirm suitable terms and provider configuration before commercial distribution. Optional vision remains off until provider data handling and model compatibility are tested. Approved retailer links need actual affiliate acceptance. Seed metadata must be replaced with permitted, verified data, and seed fallback removed. Publish a real privacy policy, terms and support page; update Legal.tsx.

## 3. Development build on your iPhone

From Windows or macOS:

```sh
npm ci
npx eas-cli@latest login
npx eas-cli@latest project:info
npx eas-cli@latest device:create
npx eas-cli@latest build --profile development --platform ios
npx expo start --dev-client
```

Register the test iPhone as prompted; let EAS manage signing credentials or provide your own. Install the build through the EAS installation link on the registered device. Developer Mode may be required. Test camera/photos, Dynamic Type, VoiceOver, permissions denied, offline persistence, foreground/background behavior and deletion. Simulator builds require a Mac for running the simulator; cloud builds do not require one.

## 4. Preflight and production build

Complete every release gate based on evidence, then set its boolean true. Do not flip flags simply to bypass a failing check. Run typecheck, lint, tests, iOS export and staging smoke tests. Review encryption/export-compliance answers against the final SDK inventory; the configuration assumes only standard exempt encryption and does not substitute for that review.

```sh
npm run release:check
npx eas-cli@latest build --platform ios --profile production
```

Create the App Store Connect app with the identical bundle ID, final name, SKU and primary language. In EAS Submit config, add the actual `ascAppId` when known or choose it interactively. Use an App Store Connect API key or the supported Apple account flow; keep key files out of source control.

## 5. TestFlight upload

```sh
npx eas-cli@latest submit --platform ios --profile production --latest
```

Wait for App Store Connect processing, answer export-compliance questions, add internal testers, install through TestFlight and rerun the end-to-end checklist. External testing may require Apple's beta review. Uploading a build does not publish the app or prove review readiness.

## 6. Store listing and review

Draft subtitle: **Your personal scent stylist**.

Draft description: **Discover what to wear from the fragrances you already own. Find thoughtful pairings for your plans, log every scent moment, and let your ratings shape a wardrobe that feels like you. Core features are free. Optional retailer links may earn us a commission, clearly disclosed before you shop.**

Suggested keyword draft: fragrance,perfume,cologne,wardrobe,layering,scent,stylist. Check current limits in App Store Connect. Do not claim scientifically validated predictions or guaranteed performance.

Capture screenshots from the final running iOS build for the display sizes currently required by App Store Connect. Suggested sequence: Today, scent ritual/application, Wardrobe, rate-a-wear, Scent DNA, Next 5. The included browser QA screenshots are not final App Store screenshots. Avoid misleading community counts and unapproved brand/retailer assets.

Complete category, age-rating questionnaire, content rights, pricing (free), availability, support URL, privacy URL and privacy disclosures. Match disclosures to Supabase identities/history, optional image-provider transmission and any actual analytics/affiliate tracking. Do not claim no collection if cloud services collect data. Review SDK privacy manifests and required-reason API declarations in the generated native build. No ATT prompt is implemented because no tracking SDK is present; reassess if tracking is added.

Review notes: explain the free local experience, optional account backup, how to add a bottle, Today → Wear → Journal → Rate → My DNA, where account deletion lives, optional weather/photo services, and that external physical-product retailer links are disclosed. Provide a dedicated working review account or a supported review path without sharing personal credentials. Do not seed fake public statistics. Keep backend and support operational during review.

Select the tested build, complete all required metadata and submit for review in App Store Connect. Choose manual release if you want to control launch timing. Respond to reviewer questions with the actual implemented behavior.

## Primary references checked during implementation

- https://docs.expo.dev/build/setup/
- https://docs.expo.dev/submit/ios/
- https://docs.expo.dev/tutorial/eas/ios-production-build/
- https://developer.apple.com/support/offering-account-deletion-in-your-app/
- https://developer.apple.com/app-store/review/guidelines/
- https://supabase.com/docs/guides/auth/quickstarts/react-native

Requirements can change; recheck these official sources at submission time.

