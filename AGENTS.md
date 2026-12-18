<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Store architecture

- Share live-header and full-page product search/filter rules in src/store/lib/product-search.ts using public products only; keep applied filters in the search URL so navigation preserves results.

- Wrap ShopContext integration tests in a fresh QueryClientProvider; keep the real administrative useQuery and mock only external data reads to avoid weakening production queries.
- Product visibility and original soft deletion share is_active; explain this in administration rather than inventing a separate deletion state without approved persistence changes.

- Keep bulk pricing under src/store/admin with narrow conditional price-only updates and existing products access; never send stock or options from stale bulk drafts, and report partial saves explicitly.

- Keep inventory reporting under src/store/admin, use the existing products permission and URL search state, and never add variant quantities to parent stock; reporting must not mutate inventory or widen access.

- Keep administration input-currency conversion in src/store/admin/product-pricing.ts and retain SAR values in drafts and writes; changing editor currency must never reprice existing products or orders.

- Build guest tracking progress only from the verified track_order response; do not imply historical event timestamps or expose order details beyond that RPC.

- Use the shared storefront product-grid style and ProductOptionsDialog for card purchases; this keeps list layouts and required-option selection consistent without affecting administration.

- Keep imported store views under `src/store/views` and navigation in TanStack file routes; this preserves the storefront without a hash-based page switcher.
- Use the generated Cloud client with database-enforced authorization and atomic checkout RPCs; never accept browser-supplied totals or administrative roles.
- Keep legacy-to-Cloud identity mapping private and link only one verified email match; this preserves ownership without trusting client identity claims.
- Load public identity and currency settings through a shared query and validate writes in the database; this keeps storefront/admin settings consistent without exposing private settings.
- Preserve SAR as the accounting reference for existing catalog/order amounts; configurable currencies change display and checkout exchange rates, not historical prices.
- Fetch public catalog content through a publishable-key server function with explicit safe projections; this keeps SSR independent of browser sessions.
- Use Cloud's native full export and snapshot recovery for complete database/auth backups, and separate Storage downloads; table CSVs are not restorable full backups.
- Administrative UI permissions mirror database roles for display only; database policies and atomic checkout remain the authorization boundary.
- Resolve account-entry visibility through admin_role and scope its result to the current authenticated identity; this prevents stale owner controls after account changes.
- Keep the administrative shell under src/store/admin and bypass the storefront shell for /admin and its descendants; this isolates navigation without duplicating routes or changing section permissions.
- Store catalog images as store-media bucket paths and display them via mediaSrc and the /media/$ redirect route; the bucket stays private and the storefront never depends on EHab's servers.

- Pass AdminShell its typed items/groups/activeId/onSelect/onSignOut contract, retain role-based visible navigation, and render saved order_items fields; incompatible aliases crash administration.

- Keep shopping advice in src/lib/advisor*.ts with server-only Gateway calls, bounded catalog embedding pages and verified live IDs, stock and budget; UI uses the existing purchase controls to preserve checkout authority.
