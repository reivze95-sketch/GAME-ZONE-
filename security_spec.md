# GAMEZONE Security Specification

## 1. Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`) and are readable and writable only by the verified owner (`request.auth.uid == userId`) or a verified admin.
2. User subcollections (`favorites`, `history`, `orders`) require `request.auth.uid == userId` and `email_verified == true`.
3. Users cannot fabricate paid orders: client-created orders may only have status `pending_payment` or `free_claimed`, and terminal/status transitions are restricted to admins.
4. Reviews require verified authentication, valid `rating` (1..5), `userId == request.auth.uid`, and only admins can moderate `status` (`published` / `hidden`).
5. Custom games (`/customGames/{gameId}`) and categories (`/categories/{categoryId}`) can only be created, modified, or deleted by verified admins (`reivze95@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`).
6. All string fields enforce explicit `.size()` bounds; all arrays enforce bounded `.size() <= MAX`; all timestamps enforce `request.time`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unverified Admin Email Spoof**: `{ email: "reivze95@gmail.com", email_verified: false }` attempting write on `/customGames/g1` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Escalation**: Regular user writing `/admins/{uid}` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Profile**: `{ uid, email, displayName, avatarUrl, role: "admin", createdAt, updatedAt }` -> `PERMISSION_DENIED`.
4. **PII Cross-User Read**: User B reading `/users/{userA}` -> `PERMISSION_DENIED`.
5. **Blanket User List Scraping**: Querying `/users` as non-admin -> `PERMISSION_DENIED`.
6. **Review Identity Spoofing**: User A creating review with `userId: "userB"` -> `PERMISSION_DENIED`.
7. **Review Status Bypass**: Regular user creating review with `status: "hidden"` or editing another user's review -> `PERMISSION_DENIED`.
8. **Rating Out-of-Range Poisoning**: Creating review with `rating: 99` or `rating: 0` -> `PERMISSION_DENIED`.
9. **Oversized String DoW Attack**: Creating review with 10,000-character comment or >128 char doc ID -> `PERMISSION_DENIED`.
10. **Fake Order Payment Spoofing**: User creating order with `status: "paid"` or updating `pending_payment` -> `free_claimed` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating review or order with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
12. **Unauthorized Catalog Mutation**: Non-admin editing `/customGames/{gameId}` or `/categories/{categoryId}` -> `PERMISSION_DENIED`.
