# Privacy implementation and publication checklist

This is a technical data inventory and draft, not a reviewed public privacy policy.

| Data                                       | Storage / disclosure                                                    | User control                                             |
| ------------------------------------------ | ----------------------------------------------------------------------- | -------------------------------------------------------- |
| Wardrobe, preferences, wear context, notes | Device AsyncStorage; Supabase only after signed-in backup               | Export, delete history, erase local data, delete account |
| Email / Apple identity                     | Supabase Auth; refresh token for Apple revocation encrypted server-side | Sign out, delete account                                 |
| Auth session                               | SecureStore on native, local storage on web QA                          | Sign out / deletion                                      |
| City                                       | Manual local context; supplied to weather provider on request           | Edit or replace with Manual context                      |
| Coordinates                                | Transient server weather request only                                   | No device location permission requested                  |
| Outfit/shelf photo                         | User-selected preview and transient provider request                    | Explicit Analyze action; discard selection               |
| Derived outfit tags                        | Context and wear records                                                | Edit context, delete history/account                     |
| Analytics / crash telemetry                | No-op adapters                                                          | Nothing transmitted by these adapters                    |
| Retailer visits                            | External retailer after explicit tap                                    | Decline link; retailer policy applies                    |

All profiles and histories are private; no public sharing or brand insights pipeline exists. Share cards use the OS share sheet at the user's request and include the selected recommendation, not their full history. No ad SDK, IDFA, background location, hidden tracking or paid subscription exists.

Account deletion calls the authenticated server function, revokes an Apple token if applicable, deletes the auth user and cascades related database records. Local data is cleared only after successful server deletion. If Apple revocation cannot run, the app surfaces an error and keeps the deletion retryable. Stage this entire path before release. Database-provider backups have separate retention and cannot be represented as instant physical erasure; the final policy must disclose actual retention and legal obligations.

Before launch: name the legal operator, provide a real support/deletion contact, publish privacy and terms URLs, set retention windows, review age audience and jurisdictions, verify processor agreements and image-provider retention, inventory actual SDK privacy manifests, complete Apple privacy disclosures from real behavior, and verify export/deletion on device. Update the in-app Legal screen to match those final documents. Future analytics, ad attribution, public community or brand reports require renewed review and appropriate consent before enabling.

## Optional online fragrance research

When enabled, signed-in users explicitly send the fragrance query to the authenticated Supabase function and OpenAI web search. No wardrobe, location, photos or wear history is included. Responses use store:false; provider operational retention still applies. Results are cached in account-scoped memory for up to 24 hours while the app remains open. Only confirmed profiles and their source URLs persist with wardrobe data and participate in exports or explicit cloud backups. See FRAGRANCE-SEARCH-SETUP.md for setup and release checks.
