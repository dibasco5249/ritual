# RITUAL — your daily scent app

RITUAL 1.2 is a working Expo iPhone app with a browser preview. Your wardrobe works locally without an account.

Open **NEXT-STEPS.md** for the current account, VS Code, and iPhone installation checklist. Open **RITUAL.code-workspace** to edit in VS Code.

## Open it

Double-click **Open RITUAL.cmd** and keep its window open. It starts the development server and browser preview at http://127.0.0.1:8081.

For iPhone, open **Open on iPhone.html**, install a compatible Expo Go version, and scan the QR code. Phone and computer must share a network that allows device connections. If Expo Go does not yet support SDK 57, use an Expo development build. Local notification delivery and Apple permissions must be checked on a physical iPhone.

## iPhone build status

The local app now targets your Expo project **ritual77/ritual**, ID `1298148b-d63e-429a-a17e-e37a57ef7eb5`. The prepared Apple bundle identifier is `com.ritual77.ritual`; Apple availability will be verified during signing. Once membership activates, use **Build RITUAL iPhone.cmd** or follow **IOS-START.md**. No signed build has been uploaded yet.

## Design and reminder update

A refreshed Today screen puts your daily recommendation first, with real bundled photography, clearer system typography, a green-and-white palette and fewer competing actions. Weather controls expand only when needed. Add or change your own bottle photo from its detail screen; photos persist on-device and travel in your explicit backups. Santal 33 includes a credited catalog photograph. Other unpictured bottles use an honest placeholder. Photo credits are in Privacy & terms and assets/photos/CREDITS.md.

For phone reminders, open **Location & daily reminders**, tap **Enable daily reminders**, allow iOS notifications, and choose morning/evening hours. Default suggestions are 8 AM and 6 PM. **Send a test reminder** schedules a notification ten seconds later. The browser previews this setup but does not send phone notifications. iPhone delivery remains to be verified on your installed build.

## Your daily loop

- Onboarding searches the full starter catalog and asks whether you want to add an unlisted cologne. Only name and brand are required; unknown notes are not invented.
- Choose optional location weather or a city. Current conditions and the evening forecast inform suggestions. Manual weather remains available.
- Edit custom fragrance names, scent families, intensity, seasons and estimated wear hours without losing bottle details.
- Open any owned bottle and tap **Wear this fragrance** to log your own choice.
- Mark a scent washed off or gone to stop its reapplication reminder while keeping its journal entry.
- Find the in-app RITUAL guide in My DNA.
- Log what you wear. Today shows your active scent and an estimated time to check whether it needs reapplying.
- Plan an evening scent by occasion. RITUAL asks whether your earlier scent is still present before suggesting a fresh one.
- Enable morning, evening, scent-check and rating reminders separately. Choose morning/evening hours; wear check-ins avoid 10 PM–7 AM. Rating or deleting a wear removes its pending check-ins.
- Rate wears to personalize suggestions and build your Scent DNA. Export/restore your wardrobe or delete mistaken wears.

Location is optional and foreground-only. Approximate coordinates are sent to Open-Meteo; precise coordinates are not saved. Weather refreshes when the app opens or returns to the foreground, at most once every 30 minutes. Reminders run locally on the phone; no background location tracking or weather refresh occurs while the app is closed. Reapplication times are estimates based on fragrance longevity and the weather captured for that wear.

Browser and phone have separate local storage. Backup restore previews the contents and asks for confirmation. Device notification preferences are reset on restore so another device cannot silently inherit consent. Existing Accord wardrobes migrate automatically; storage keys retain the old name for compatibility.

## Verification

70 unit/integration/database tests passed. TypeScript and lint passed. The mobile-sized browser flow passed with no runtime errors, including custom onboarding bottles, city/location weather fixtures, evening plans, reminder settings, ratings, restore and deletion. iOS Hermes and web bundles export successfully. Evidence is in `evidence/`. An exported iOS bundle is not a signed IPA or physical-device validation.

## Before public release

The live weather adapter currently uses Open-Meteo's free development/noncommercial service. Confirm suitable commercial terms and configure a licensed provider or server proxy before commercial distribution: https://open-meteo.com/en/terms. Never ship a private weather API key in the app.

Photo recognition, sign-in, Apple authentication, cloud backup and retailer offers need real service credentials. The fragrance library now includes 62 profiles linked to official brand sources. Some have identity information only; missing notes remain empty. Live fragrance research is prepared but requires separate Supabase and OpenAI API accounts: follow [FRAGRANCE-SEARCH-SETUP.md](FRAGRANCE-SEARCH-SETUP.md). Older illustrative profiles remain available for existing bottles and demo mode. Community activity stays empty until real opt-in data exists.

Confirm the prepared Apple bundle identifier during signing, finish legal/support details, and perform physical iPhone QA before a signed release. See `README.md`, `.env.example` and `APP_STORE_SUBMISSION.md`. No App Store submission was attempted.

The inherited dependency audit reported 31 advisory entries (19 high, 12 moderate), mainly Expo/build tooling plus a router parser dependency. Resolve these with compatible upstream versions before release; do not use `npm audit fix --force` to force incompatible framework downgrades.
