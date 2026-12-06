# Firestore Security Specification — Koiné Studio

## 1. Data Invariants
- All user progress (`private/profile`, `srsCards`, `lessonProgress`, `blindTranslations`, `dailyActivity`, `gameStats`) lives strictly inside `/users/{userId}/...`.
- Only authenticated users with verified emails (`request.auth.token.email_verified == true`) whose `request.auth.uid == userId` may read or write under their own `/users/{userId}` tree.
- Every document enforces strict `keys().hasAll(...)` and `keys().hasOnly(...)` schema validation, `ownerId == request.auth.uid` (or `uid == request.auth.uid`), bounded string lengths, numeric ranges, and server timestamps (`updatedAt == request.time`).
- Global default-deny catch-all (`match /{document=**} { allow read, write: if false; }`) blocks any undefined collection or unauthenticated access.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/userA/srsCards/G3056` -> PERMISSION_DENIED.
2. Unverified email user writing to `/users/userA/srsCards/G3056` -> PERMISSION_DENIED.
3. Cross-user read/write by `userB` on `/users/userA/private/profile` -> PERMISSION_DENIED.
4. Identity spoofing: `userA` writing `ownerId: "userB"` inside `/users/userA/srsCards/G3056` -> PERMISSION_DENIED.
5. Shadow field injection: `userA` adding `isAdmin: true` to `lessonProgress` -> PERMISSION_DENIED (`hasOnly` rejects).
6. Oversized document ID (>128 chars or invalid chars) -> PERMISSION_DENIED (`isValidId`).
7. Oversized `userText` (>2000 chars) in `blindTranslations` -> PERMISSION_DENIED.
8. Invalid `strongs` pattern (`"INVALID"`) in `srsCards` -> PERMISSION_DENIED.
9. Negative `repetitions` or `easeFactor < 1.3` in `srsCards` -> PERMISSION_DENIED.
10. Client-forged `updatedAt` timestamp (`!= request.time`) -> PERMISSION_DENIED.
11. Mutating `ownerId` or `lessonId` during `update` -> PERMISSION_DENIED.
12. Accessing non-existent top-level `/tasks` or `/admins` -> PERMISSION_DENIED.
