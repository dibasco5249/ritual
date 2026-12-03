# Affiliate and sponsored commerce

The app is free. No subscription, paywall or in-app purchase entitlement exists. Organic ranking does not inspect affiliate status, commission or sponsorship. A unit test verifies commercial metadata cannot alter recommendations.

`product_offers` supports retailer, HTTPS URL, known price/currency, checked timestamp, availability and affiliate flag. `OfferScreen` fetches actual enabled offers and displays disclosure before opening an external URL. There are no invented prices or active affiliate links in seed data. The affiliate flag controls disclosure, not ranking. Prices are labeled as last checked, not guaranteed current.

Operator workflow: obtain retailer/affiliate approval, record the legitimate offer and retailer domain, verify redirects and price/availability, set checked_at, verify the visible commission disclosure, then enable the row. Service credentials belong in secured operator environments. Review inspired-by claims; similarity is not identity. Verify tracking implications of the final affiliate provider and update privacy disclosures accordingly.

Sponsored campaign tables are separate, disabled and service-managed. The current app does not display a sponsored placement. A future placement must use an unmistakable Sponsored label in a separate discovery section. Never inject a campaign boost into the personal stylist.

No outbound click is counted as a purchase. Affiliate attribution, webhook signatures, conversion deduplication, refunds and program-specific reporting are future provider work. Aggregated brand insights are not implemented or silently authorized by ratings.
