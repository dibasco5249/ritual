# Test RITUAL on your iPhone

Apple setup reported complete: App Store listing `RITUAL: Daily Scent`, explicit Bundle ID `com.ritual77.ritual`, SKU `ritual-ios-001`, Sign in with Apple enabled. The installed app display name remains `RITUAL`.

Open this project folder in VS Code and choose Terminal > New Terminal. Run these commands one at a time:

```powershell
npx eas-cli@latest login
npx eas-cli@latest project:info
npx eas-cli@latest build --platform ios --profile testflight
```

Sign into Expo as `ritual77`. Check that project:info shows `ritual77/ritual`. Follow the Apple sign-in prompts using the Apple account that owns the app, and let EAS generate the signing certificate and provisioning profile when asked. Enter passwords and verification codes only in the trusted CLI prompts.

Once the build succeeds, run:

```powershell
npx eas-cli@latest submit --platform ios --profile testflight
```

Choose the build you just created. If asked which App Store Connect app to use, select `RITUAL: Daily Scent`. Its numeric Apple ID is in App Store Connect > your app > App Information; it is different from the Bundle ID.

After Apple finishes processing the upload, open App Store Connect > your app > TestFlight. Resolve any export-compliance questions accurately for the actual build, create an internal testing group, add your own eligible App Store Connect user, and add the build. Install TestFlight from the iPhone App Store and accept the invitation. Internal testing does not need device registration through EAS.

Uploading does not automatically release the app publicly. TestFlight is where we test onboarding, saving bottles after a restart, reminder delivery with the app closed, permission denials, sign-in and account deletion. Online services still require their own configuration; this profile does not connect them.

The testflight profile uses the EAS preview environment and does not set the public-release flag. The production profile still runs the existing release checks. Do not submit this unfinished test build for public App Review; complete and verify the release requirements first.

Sources: https://docs.expo.dev/submit/ios/ and https://docs.expo.dev/build/eas-json/.
