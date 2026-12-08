# Security Specification — Gen Hijau SMP Negeri 248 Jakarta

## 1. Data Invariants
1. Public visitors can `get` and `list` `/products`, `/siteContent`, and `/wasteStats` to browse the catalog and waste statistics without logging in, but can NEVER create, update, or delete any catalog, content, or statistics document.
2. Write operations (`create`, `update`, `delete`) on `/products`, `/siteContent`, `/wasteStats`, and `/admins` require `request.auth != null`, `request.auth.token.email_verified == true`, and verified admin identity (bootstrapped email `kominfotik248jkt@gmail.com` or document presence at `/admins/$(request.auth.uid)`).
3. All single-document operations enforce `isValidId(id)` matching `^[a-zA-Z0-9_-]+$` and `<= 128` chars.
4. Every string field enforces strict `.size()` bounds and every array field enforces strict `.size()` bounds and first-element type checks.
5. `updatedAt` and `addedAt` must equal `request.time`; `updatedBy` and `addedBy` must equal `request.auth.uid`.
6. `/admins` never allows blanket public reads; `get` is restricted to self (`request.auth.uid == adminUid`) or `isAdmin()`, and `list` is restricted to `isAdmin()`.

## 2. Adversarial Payloads Checked ("Dirty Dozen")
1. Unauthenticated `create` on `/products/p1` -> `PERMISSION_DENIED`
2. Authenticated non-admin user `update` on `/products/p1` -> `PERMISSION_DENIED`
3. Spoofed admin email with `email_verified: false` `update` on `/siteContent/main` -> `PERMISSION_DENIED`
4. Shadow field injection (`isVerified: true`) on `/products/p1` -> `PERMISSION_DENIED`
5. Oversized ID injection (200-char doc ID) on `/products/{id}` -> `PERMISSION_DENIED`
6. Oversized string (`name` > 120 chars) on `/products/p1` -> `PERMISSION_DENIED`
7. Unbounded `variants` array (> 6 items) on `/products/p1` -> `PERMISSION_DENIED`
8. Spoofed `updatedBy` UID not matching `request.auth.uid` -> `PERMISSION_DENIED`
9. Client-forged `updatedAt` timestamp != `request.time` -> `PERMISSION_DENIED`
10. Non-admin `list` query on `/admins` -> `PERMISSION_DENIED`
11. Self-promotion `create` on `/admins/{myUid}` by non-admin -> `PERMISSION_DENIED`
12. Invalid `category` enum value on `/products/p1` -> `PERMISSION_DENIED`
