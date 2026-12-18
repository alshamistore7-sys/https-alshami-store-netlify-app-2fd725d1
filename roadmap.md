# Current request — AI shopping advisor (paused at user request)

- [x] Stop further implementation and checks as requested by the user.
- [ ] Resume only if the user explicitly requests it; integration and verification remain incomplete.

- [ ] Add Arabic advisor window, home/listing entry and /advisor direct link.
- [ ] Connect Gateway semantic recommendations to available public catalog and authoritative currency/budget checks without data writes.
- [ ] Test budget, stock, fake IDs, failures and live mobile/desktop usage; do not publish.

# Current request — storefront currency repair

- [x] Connect all home card prices and live search to the selected display currency; show enabled currencies only.
- [x] Verify default YER, home/search/product price agreement, switching currencies and saved choice after reload; 97 tests passed, build OK, no repricing or data writes.

# Current request — administration runtime repair

- [x] Correct AdminShell input names, existing access loading, edit context and saved order field references.
- [x] Guard banner list indexing without changing storage or database policies.
- [x] Add regression coverage for real navigation, permission restrictions and order details; 94 tests passed.
- [x] Verify TypeScript (build OK), authenticated desktop/mobile administration, saved order details and banner editor without saving data; no deployment.

# Store migration

## Current request — store header source delivery
- [x] Review existing header, identity, public products, search, notifications and filter dependencies.
- [x] Prepare RTL two-row header, active-product live results and reusable filters; retain logo, cart, account, currency and existing navigation.
- [x] Verify 91 tests and live menu/search/filter interactions at desktop and 360/390px phone widths; no build command or data writes. Unread notification state on a real account remains unverified.
- [x] Deliver complete source files; no deployment or publication.

## Current request — limited product visibility corrections
- [x] Guard missing administrative product lists without losing existing filters.
- [x] Repair QueryClient test setup while preserving production administration queries.
- [x] Correct home brand typing and unsupported Link property without redesign.
- [x] Explain original soft deletion versus visibility controls without changing persistence.
- [x] Run regressions (79 passed) and automatic TypeScript/build checks (build OK); package complete source files without publishing. Live administrative writes and physical-phone gestures remain unverified; desktop mouse-drag browser check did not confirm scrolling.

## Current priority — EHab catalog replacement and feature transfer
- [x] Identify the accessible source project: store of EHab v2 app.
- [x] Obtain source CSV exports: 1,091 products, 136 categories, 76 brands, 179 option values and 2,344 image references.
- [x] Verify record counts, YER currency, current 140 YER/SAR display rate, category/brand references and option pricing; audit every image URL.
- [x] Replace the visible catalog after a hidden, validated import; preserve all 15 old products and 4 historical orders rather than deleting referenced records.
- [x] Import 1,091 products, 136 categories, 76 brands and 179 options without schema, RLS or Owner changes; 73 products with no valid source image use the official Alshami logo instead of broken URLs.
- [x] Remove the former 500-product storefront fetch limit, paginate product grids, cap home sliders and verify mobile/desktop browsing, search, YER prices and variant cart behavior; 45 tests pass and automatic build is OK.
- [ ] Mirror the 2,144 working public source images into storage owned by this project, and obtain replacements for the 200 unavailable image references (150 product, 49 variant, 1 brand); source public URLs remain an external dependency.
- [x] Compare source administration against current working features; transfer only missing capabilities in separately tested stages.
- [ ] Reconnect required external services in this workspace; do not claim source integrations or automated delivery are active here.

## Current stage — EHab administration parity
- [x] Transfer independent bulk pricing with currency conversion, preview, existing products permission, conditional price-only updates, and explicit partial failure reporting; exclude stock and historical orders.
- [x] Verify bulk pricing logic, partial saves, permission restrictions (66 tests passed), automatic build OK, and real authenticated desktop/mobile preview and URL search restoration without changing live catalog values; live price writes were intentionally not exercised.
- [x] Compare EHab administration source against current Alshami features without reading source accounts or secrets; preserve existing product CRUD, coupons, banners and invoice rendering.
- [x] Add an independent, read-only inventory report using existing products access, separate option quantities, search/status filters, URL restoration, bounded pages and SAR CSV export; 55 tests pass, automatic build OK, real authenticated desktop/mobile checks and CSV download pass without writes.
- [ ] Complete inventory quantity adjustment only after approving a safe concurrent-update design inside Alshami; do not copy EHab's browser read/overwrite stock updates.
- [ ] Transfer additional administration groups only in the next separately verified stage; suppliers, loyalty, abandoned carts and persisted invoice/payment workflows wait for explained and approved Alshami persistence changes. Source marketing integrations and Drive need fresh connections; media auditing and non-price bulk editing remain next-stage work.
- [x] Confirm independence: reuse source code patterns only; never connect transferred features to EHab database or modify it.
- [x] Add input-currency editing for existing sale/cost/old and size-option prices, preserve description/images/options, expose existing subcategory selection and retain brand controls; no schema or permission changes.
- [x] Verify editor conversion and preservation with 4 new tests (49 total passed); automatic build OK. Real authenticated desktop/mobile editor checks passed without saving any product.
- [x] Reorganize the product editor into EHab-style tabs (basic data, pricing and stock with profit indicator and display status, images, options) without data changes; 66 tests pass, desktop/mobile tab checks without saving.
- [ ] Add independent ingredients/usage fields only after explicit approval for changes to Alshami data; user confirmed source independence, not column additions. Do not pack them into notes or description.
- [ ] Transfer remaining administration capabilities in tested stages; suppliers, loyalty, abandoned carts and per-currency price overrides require approved persistence designs.
- [ ] Reconnect Google Drive, Meta and WhatsApp separately; source code is not proof of active integrations.

## New workspace connections
- [ ] Clarify whether GitHub API and Google Drive are for app-wide data, per-user data, or chat-only access.
- [ ] Connect GitHub API afresh in this workspace after the usage choice.
- [ ] Connect Google Drive afresh in this workspace after the usage choice.

## Current request — tracking and payment usability
- [x] Confirm existing invoice integration without recreating it; comprehensive invoice verification remains pending.
- [x] Improve tracking using only the existing verified status (no invented event dates).
- [x] Add copy-account-details control without changing payment records or checkout behavior.
- [x] Run regressions (44 passed) and mobile/desktop tracking checks with a simulated RPC; automatic build OK. Account copying verified in a component test, not on a physical phone.
- [x] Stop after this stage; defer database and inventory changes for explicit approval. Full invoice recovery and actual WhatsApp delivery remain unverified.

## Current request — checkout build fix and cancellation review
- [x] Review CheckoutPage and replace zone_fee PromiseLike.catch with guarded async/await only.
- [x] Run regression tests (39 passed) and inspect automatic build OK; verify real delivery-zone selection without saving an order.
- [x] Review live inventory deduction/cancellation and present unexecuted SQL with safety limitations; database implementation awaits explicit approval.

## Current request — storefront product cards
- [ ] Unify all storefront product lists to two balanced columns and replace cart icons.
- [ ] Add required-option selection dialog without changing cart or database authorization.
- [ ] Verify mobile/desktop lists, direct additions and size/color additions; preserve administration.

## Current request — independent administration
- [x] Add Owner-only account entry resolved by admin_role without changing authorization.
- [x] Isolate /admin from storefront chrome and add grouped desktop/mobile navigation for existing sections only.
- [x] Run role, route, layout and browser checks; report results without publication.

## Current request — order management phase one and sharing
- [ ] Add order event timeline with authorized actor names, status/date filters and shipping CSV selection.
- [ ] Add shipping fields and atomic, once-only cancellation/restocking after inventory inspection.
- [ ] Preserve existing product URLs and add native/WhatsApp/copy sharing with SSR product metadata.
- [ ] Verify database permissions, inventory idempotency and desktop/mobile UI; document results without publishing.

## Completion review — December 2026
- [ ] Connect public categories, brands, banners, offers and approved reviews.
- [ ] Audit database permissions and administrative access.
- [ ] Replace misleading backup/restore with safe exports and documented full recovery.
- [ ] Verify checkout, Yemeni phones, delivery, payments, coupons and stock.
- [ ] Verify image upload/replacement/order and administration on mobile/desktop.
- [ ] Run final regression checks and report remaining blockers; do not publish.

- [x] Recreate source storefront and all detected pages on TanStack routes.
- [x] Preserve database-backed orders, account data, notifications and secure administration.
- [x] Verify mobile/desktop browsing, cart, checkout and data isolation.
- [ ] Import existing records and user identities (blocked: exports not attached).
- [ ] Verify imported-user email/password setup (blocked: users export and user interaction).
- [ ] Publish and check cutover (blocked: publication decision and old site URL).

- [x] Assign real administrator to the verified account designated by the user.
- [ ] Verify retained WhatsApp/marketing settings (blocked: existing number/IDs; source automation was not implemented).

# Phase one — editable store identity
- [x] Unify visible identity and route metadata without rebuilding the store.
- [x] Connect appearance, logo, contact, about content and currencies to existing settings.
- [x] Verify administrator persistence, visitor display, currency checkout compatibility and responsive layout.

- [x] Apply the supplied original logo without modification and the requested turquoise/burgundy/creamy-white/light-gold palette.
