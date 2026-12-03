# Release scope and next ten priorities

Implemented local V1: native tabs and design system, five-step onboarding, manual/search/custom wardrobe, favorites and notes, manual weather/occasion/outfit controls, residual scent handling, deterministic singles/pairs, application guidance, wear logging and full rating form, gradually learned DNA, journal filters, coverage and Next 5, private custom combinations, personal analytics, export/erase flows, image confirmation UI, empty community charts, native share-card and reminder adapters.

Implemented but requires setup and end-to-end device/staging validation: email OTP, native Apple sign-in and revocation, Supabase backups/restores and account deletion, licensed catalog ingestion, live city weather, optional vision, verified retailer offers, native notifications and sharing.

Architecture only: public contribution/aggregation pipeline, all leaderboard ranking modes beyond weighted ratings, public creator profiles, achievements beyond the local Explorer signal, sponsored placements, remote analytics/crash SDK, advanced triples, automated incremental synchronization and full admin dashboard. Typed/RLS tables and docs are provided where relevant; these are not claimed as finished product features.

Ten priorities after initial launch (complete release blockers first):

1. Measure recommendation satisfaction with consented real wear data and evaluate scoring weights.
2. Expand the licensed catalog and resolve bottle editions/duplicate identities.
3. Add robust incremental cross-device sync, conflict UX and guest-account import.
4. Improve occasion- and climate-specific personal learning with adequate data thresholds.
5. Add sample/decant offers and approved Dossier/retailer integrations, with verified pricing.
6. Improve bottle recognition through OCR/candidate retrieval and human correction metrics.
7. Add opt-in community contributions, anti-fraud defenses, moderation/reporting and blocking.
8. Launch privacy-preserving monthly charts and useful occasion/category rankings.
9. Refine share cards, onboarding and gentle reminder timing using retention evidence.
10. Build an operator portal for catalog quality, campaign governance and consented aggregates.
