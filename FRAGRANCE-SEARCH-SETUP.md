# Connect RITUAL fragrance search

The expanded bundled library works now without accounts. Online lookup is implemented but NOT deployed or live. This setup is separate from Apple approval and VS Code sign-in.

## What you create

1. Create a Supabase project at https://supabase.com/dashboard. Keep the project password private.
2. Create an OpenAI API project at https://platform.openai.com/ and configure billing and usage alerts. ChatGPT subscriptions do not supply this app's API usage. Create a project API key; never paste it into chat or into an EXPO_PUBLIC variable.
3. In the Supabase project, configure email authentication and production email delivery. The initial online-search implementation requires a signed-in RITUAL user; local catalog/manual entry stay account-free. Anonymous paid search is not enabled.

## Backend setup

From the project directory, use the Supabase CLI:

```powershell
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REFERENCE
npx supabase db push
npx supabase functions deploy fragrance-search
```

Review the included migrations before applying them to an existing database. Use a new development project for first testing. The migrations include private account data and the server-only rate-limit function used by search. Do not run the illustrative seed for a real catalog.

In Supabase Dashboard > Edge Functions > Secrets, add:

- FRAGRANCE_SEARCH_API_KEY: your OpenAI project API key
- FRAGRANCE_SEARCH_MODEL: gpt-4.1
- FRAGRANCE_SEARCH_ENABLED: true

Supabase supplies its own service-role credentials to the function. Never put these in the mobile app. The function independently validates the user's session even though platform verify_jwt is false. Every research request has a 10/hour/account limit; add project-wide budget controls and abuse monitoring before a public launch.

## App connection

Copy .env.example to a private .env file. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to the public project URL and anon key. Set EXPO_PUBLIC_FRAGRANCE_SEARCH_ENABLED=true. Keep all private API keys on the server.

Restart the preview after changing these values. Add the same public variables to the EAS preview environment and rebuild the phone app to include the connection. Sign in from You in RITUAL, then open Wardrobe > Add a fragrance. Type the brand and scent, tap Search online, review the exact concentration and sources, and confirm the bottle.

## Acceptance checks before enabling for other people

Try LV Imagination, Dior Sauvage EDT versus EDP, a genuinely rare fragrance, a deliberately nonexistent fragrance, missing notes, no internet, expired sign-in, the hourly limit, a canceled search, and two searches completed out of order. Confirm research saves through an app restart and backup restore, and an update preserves bottle notes/photos/history. Verify the backend with a real API request and inspect spend. Automated provider fixtures do not prove live service availability.

## Data behavior

Queries alone are sent for research. No wardrobe, location, photos or wear history is supplied to the AI provider. Responses use store:false. Existing provider operational retention still applies; update the final privacy policy accordingly. Lookups use a small account-scoped memory cache for 24 hours while the app remains open. Only confirmed records persist in the user's wardrobe; there is no shared public user-generated catalog or database of user queries.

Every web result must cite a URL returned by the search tool. This prevents accepting invented URL references but cannot prove every extracted fact: users still review matches, versions and source pages. Unknown note stages stay empty. Fragrance families, seasons, occasions and the initial wear window are estimates, not brand or laboratory measurements. No scraping of third-party fragrance databases, copyrighted product descriptions, ratings or product photos is implemented. Public catalog rights and metadata review remain a release requirement.

References: https://supabase.com/docs/guides/functions/deploy, https://supabase.com/docs/guides/functions/secrets, https://developers.openai.com/api/docs/guides/tools-web-search
