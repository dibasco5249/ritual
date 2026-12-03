# Database and security

Apply `001_core.sql` then `002_transactions.sql`. Auth users live in Supabase `auth.users`; deleting a user cascades through all personal records. Every application table has RLS enabled. Client roles have SELECT only; personal SELECT uses `auth.uid() = user_id`. Authenticated client mutation is restricted to `save_state`, a security-definer transaction with an explicit user check and an empty search path. No client can choose the owner written by this function.

Normalized active tables: profiles, user_preferences, user_fragrances, wear_logs, wear_log_fragrances, ratings, combinations, combination_fragrances. `user_created_combinations` is a security-invoker view. Foreign keys include owner IDs for child records, preventing cross-user parent references. `app_states` stores the exact restore snapshot and revision. All backup projections are atomic; any invalid rating or spray count rolls back the transaction.

Catalog tables: fragrances plus fragrance_notes, fragrance_accords, fragrance_seasonality and fragrance_occasions. Metadata JSON currently drives the app/import; note/accord tables are extension points for server-side filtering. Product names are examples, estimates are authored fixtures, and seed rows remain unapproved. Do not treat source labels as a substitute for data rights.

Commerce tables: retailers, product_offers, affiliate_links, sponsored_campaigns. Only trusted operators can modify them. Approve domains, verify current offers and record timestamps before setting `available`. No offers are seeded. Campaigns remain disabled; sponsorship is not a ranking input.

Architecture tables: weather_context, outfit_context, recommendations, recommendation_items, recommendation_feedback, collection_gap_analysis, scent_profile_vectors, notifications, achievements, user_achievements, sponsored_impressions and sponsored_clicks. They are RLS-protected future projections; the active client keeps these contextual details in snapshots and wear records. They are not presented as fully populated analytics pipelines.

Community aggregates require at least 20 ratings and 10 distinct users at the database level. The client supports marketing category and period filters with weighted ranking. Private wears are never automatically published. Build an explicit opt-in contribution pipeline, unique-user fraud defenses, period boundaries and minimum cohort checks before populating aggregates. Bayesian score: `(sum + 20 × 3.5) / (count + 20)`.

`private.apple_tokens` holds AES-GCM encrypted Apple refresh tokens. Private schema is inaccessible to anon/authenticated roles. Only service-role RPCs can store/retrieve them. `private.rate_limits` enforces per-user hourly quotas for functions. Apple deletion revokes the stored token before deleting the auth user. Do not deploy Apple auth without configuring its exchange/revocation secrets.

RLS tests run migrations in embedded PostgreSQL (PGlite) with synthetic auth roles/claims and verify isolation, privileged-write denial, conflict handling and cascading deletion. The trigram extension/index is omitted only in that embedded harness. Re-run on a real local/staging Supabase before shipping. Staging must additionally test the HTTP gateway, JWT expiry, provider failures, account deletion, view permissions, rate limits, and abusive payloads.
