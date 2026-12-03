# Architecture

Accord is an Expo SDK 57 / React Native 0.86 / React 19 / TypeScript strict application. Expo Router owns navigation. Components use native views, presses, text, inputs, image picking, notifications and sharing. Web is a QA surface for the same components.

`domain/engine.ts` is pure and deterministic. It never reads commercial relationships, performs network calls or invokes an LLM. `domain/state.ts` handles immutable transitions; ratings attach to unique wears, so editing a rating never increases its sample count. `validation.ts` checks persisted local and loaded cloud state.

`Store` hydrates account-partitioned AsyncStorage before rendering. Writes are serialized; failures are shown. Only auth tokens are held in iOS SecureStore, using chunks for long sessions. Personal wardrobe history is ordinary application storage, not an encrypted vault. Supabase session auto-refresh follows native foreground state. Cloud state uses explicit backup and optimistic revision checks; conflicts require export/reload rather than silently overwriting another device.

Cloud `save_state` is a single transaction: it verifies the authenticated user, locks their revision, rejects stale writes, then projects a complete backup into profiles, preferences, wardrobe, wears, ratings and combinations. A private JSON snapshot preserves the richer mobile model and supports exact restore. This hybrid is intentionally simpler than bidirectional offline mutation synchronization. It scales to 1,000 bottles / 10,000 wears / 4 MB per backup; automatic incremental sync is a later migration.

Catalog has an illustrative bundled baseline and approved remote records. Remote records with the same ID override the seed. The production gate requires licensed catalog data and removal of seed fallbacks; the current source intentionally remains visibly labeled for development. Operator import tooling validates records. Native bottle art is original and not product photography.

Provider contracts separate weather, image analysis, analytics and retailer offers. Image/Apple secrets remain in authenticated Edge Functions. Authenticated rate limits are service-only and stored server-side. All outbound URLs are fixed provider endpoints or approved HTTPS retailer offers; no user-supplied server fetch target is accepted.

Public user content is not implemented; profiles stay private. Community aggregate tables are writable only by trusted services, not by users. No private history is currently aggregated. A future consent model, fraud controls, reporting/blocking and moderation process are release prerequisites for public community contributions.

Known architecture limits: no automatic incremental sync, no account merging/import UI, local JSON serialization grows with history, coarse weather-code grouping, only first city geocoder match, and bounded catalog loading rather than a fully paginated server search. These limits are documented rather than hidden behind simulated success.
