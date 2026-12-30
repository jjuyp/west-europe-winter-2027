# 冬行西歐｜公開景點與私人行程

GitHub Pages publishes a public destination catalogue and application source only. The full original itinerary, guide, private A/B planning context and initial trip body are provisioned in the restricted `west27_private.seed` table, not in this repository. The owner email is configured in that table by the Supabase project administrator; it must not be committed.

The signed-in client calls `west27_private_bootstrap`. It returns the private guide only after verifying the email and owner or trip membership in the database. The owner initializes the original trip on first login and can manage invitations, editor/viewer permissions and revocation. Invitees must verify their own email. Anonymous users can browse the public catalogue only.

The browser never caches the private bootstrap response in its service worker. Private trip drafts may be stored locally under account-specific keys to support interrupted synchronization; signing out cleans those caches. A previously saved unscoped local itinerary is not loaded automatically; the owner can explicitly import it after login.

Run with any static HTTP server. Hosted authentication redirects use the configured GitHub Pages URL. Recreating the deployment requires provisioning the private seed separately through an administrator-only connection. Never publish the private seed, credentials or personal trip data in a migration.

Older public Git commits may still contain previously published itinerary information. Removing it from the latest version does not erase historical copies, forks or downloads.

## V5.0

Release comparison, desktop/mobile screenshots, independent review and laboratory metrics: [QA V5.0](qa/v5/index.html). No database or authorization change. Previous stable release: a8a4d5a43dbd529a38bccfcd9759e419916dc5b2.
