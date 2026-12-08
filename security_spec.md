# Security Specification — EMAN Coffee & Kitchen

## 1. Data Invariants
1. **Menu & Table Catalog Integrity**: Only verified admins (`isAdmin()`) may create, update, or delete `menuItems`; only staff or admins (`isStaffOrAdmin()`) may update `tables` status (`available` | `occupied` | `reserved`).
2. **Order Ownership & State Machine**: An `order` cannot be created unless `customerId == request.auth.uid`, `status == 'new'`, `createdAt == request.time`, and `updatedAt == request.time`. Only `isStaffOrAdmin()` may advance `status` (`new` -> `preparing` -> `ready` -> `completed`). Once `status == 'completed'`, non-admins cannot mutate the order.
3. **PII Isolation**: Customer phone, email, and delivery address in `users/{userId}/private/profile` are strictly readable and writable only by the owning user (`request.auth.uid == userId`) or an admin (`isAdmin()`). Orders containing customer phone/email/address can only be read/listed by their owning `customerId` or `isStaffOrAdmin()`.
4. **Role & Privilege Protection**: Users creating `/users/{userId}` can only initialize `role == 'customer'` and cannot escalate `role` to `'staff'` or `'owner'`.
5. **Review Moderation**: Customers can only create reviews with `authorId == request.auth.uid` and `status == 'pending'`. Only admins may approve (`'published'`), hide (`'hidden'`), or set `teamReply`. Unauthenticated readers can only read/list reviews where `status == 'published'`.
6. **Inventory Protection**: Ingredient stock and supplier data in `inventory/{itemId}` are strictly restricted to `isStaffOrAdmin()`.

## 2. The "Dirty Dozen" Payloads
1. **Identity Spoofing on Order Create**: `{ customerId: "victim-uid", status: "new", ... }` by attacker -> `PERMISSION_DENIED`.
2. **Order State Shortcutting**: Customer attempts `update` on own order setting `status: "completed"` -> `PERMISSION_DENIED`.
3. **Ghost / Shadow Field Injection**: Order create includes `{ ..., isFreeOrder: true }` -> `PERMISSION_DENIED`.
4. **Privilege Escalation on User Profile**: Customer sets `{ role: "owner" }` on `/users/{uid}` -> `PERMISSION_DENIED`.
5. **PII Cross-User Read**: Authenticated customer A reads `/users/customerB/private/profile` -> `PERMISSION_DENIED`.
6. **Unbounded Order Items Array**: Order create sends `items` array with 50 items (> 20 limit) -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Document ID contains 200 characters or invalid characters (`../hack`) -> `PERMISSION_DENIED`.
8. **Review Status Bypass**: Customer creates review with `status: "published"` directly -> `PERMISSION_DENIED`.
9. **Terminal Order Mutation**: Staff attempts to revert a `completed` order back to `new` -> `PERMISSION_DENIED`.
10. **Unverified Email Spoofing**: Token with `email: "n51341951@gmail.com"` and `email_verified: false` attempts admin write -> `PERMISSION_DENIED`.
11. **Blanket Order List Scraping**: Customer runs unfiltered `collection(db, 'orders')` list query -> `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Order create passes a backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
