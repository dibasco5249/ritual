# Install RITUAL on your iPhone

RITUAL is already a native Expo / React Native app. The next step is a signed standalone iPhone build through Expo's cloud service.

Update: Apple membership and the App Store Connect record are now reported active. For the current TestFlight path, follow [TESTFLIGHT-START.md](TESTFLIGHT-START.md). The older direct-install instructions below are an alternative; TestFlight does not require registering the phone's device ID.

## Account status

1. Expo project ritual77/ritual is already configured. The terminal may still require a separate Expo sign-in.
2. Apple Developer membership is active, as reported by the owner.

Complete identity verification, agreements and payment yourself. Do not send passwords or recovery codes in chat. Use NEXT-STEPS.md and the build helper after activation.

## Connect and build

The local configuration targets the existing Expo project `ritual77/ritual` (ID `1298148b-d63e-429a-a17e-e37a57ef7eb5`). The registered bundle identifier is `com.ritual77.ritual`. For direct installation using the preview profile, register your iPhone first.

Use **Build RITUAL iPhone.cmd** for the guided terminal flow after Apple activates your membership.

The project ID and owner are included in `src/config/project.json`; no new Expo project needs to be created. The dynamic app configuration also reads `APP_BUNDLE_ID` and `EXPO_PUBLIC_EAS_PROJECT_ID`. Save the selected identifier and Expo project UUID in local `.env` and the EAS preview environment. If EAS init asks for a manual config update, use the returned UUID in `EXPO_PUBLIC_EAS_PROJECT_ID`. Confirm project ownership with `eas project:info` before uploading.

From this project directory:

```powershell
npx eas-cli@latest login
npx eas-cli@latest project:info
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile preview
```

Follow the trusted CLI's Apple signing prompts and register the iPhone before building. The existing `preview` profile bundles the app so it can run without a computer or development server. Install using the EAS installation link on the registered iPhone.

No signed installation or upload has been created yet: Apple activation, terminal sign-in, device registration and signing are outstanding.

## Phone checks

Add a custom cologne, enable optional location and reminders, log and rate a wear, and plan an evening scent. Check notification delivery while the app is closed, denied permissions, and saved data after restarting.

TestFlight uses the separate testflight profile described in TESTFLIGHT-START.md. Public release uses the production profile and the release preparation documented in START-HERE.md and APP_STORE_SUBMISSION.md.

Official build instructions: https://docs.expo.dev/build/setup/ and https://docs.expo.dev/build/internal-distribution/.

