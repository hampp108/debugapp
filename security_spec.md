# Security Specification — Debug Quest Firestore Rules

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read, created, or updated by the authenticated owner whose `request.auth.uid == userId`, and `uid` inside the payload must equal `userId`.
2. `UserProfile` contains PII (`email`), so blanket reads or cross-user reads are strictly forbidden.
3. A `JournalEntry` at `/users/{userId}/journal/{entryId}` requires the parent `/users/{userId}` document to exist (Master Gate), and `userId` in the document must match `request.auth.uid` and the path `{userId}`.
4. `createdAt` is immutable on `UserProfile` and must equal `request.time` on creation; `updatedAt` must equal `request.time` on create and update.
5. `LeaderboardEntry` at `/leaderboard/{userId}` contains zero PII (`email` is forbidden), is writable only by its owner `request.auth.uid == userId`, and is listable/readable only to signed-in users with validated integer `xp >= 0`.
6. Bounded arrays (`completedQuests`, `defeatedMonsters`, `unlockedAchievements`) must never exceed 30 elements and must validate element type on non-empty arrays.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read/write to `/users/hero1` -> PERMISSION_DENIED.
2. Cross-user read to `/users/otherUser` -> PERMISSION_DENIED.
3. Shadow field injection (`isAdmin: true`) on `/users/{uid}` create -> PERMISSION_DENIED.
4. Identity spoofing (`uid: "other"`) inside `/users/{uid}` -> PERMISSION_DENIED.
5. Forged client `createdAt` timestamp (`"2020-01-01"`) -> PERMISSION_DENIED.
6. Modifying immutable `createdAt` or `uid` on `/users/{uid}` update -> PERMISSION_DENIED.
7. Oversized `displayName` (> 60 chars) -> PERMISSION_DENIED.
8. Unbounded array (> 30 items) in `completedQuests` -> PERMISSION_DENIED.
9. Creating a `/users/{uid}/journal/{entryId}` without an existing parent `/users/{uid}` -> PERMISSION_DENIED.
10. Invalid `errorCategory` (`"unknown"`) in journal entry -> PERMISSION_DENIED.
11. Injecting PII (`email`) into `/leaderboard/{uid}` -> PERMISSION_DENIED.
12. Overlong path variable ID (> 128 chars or special characters) -> PERMISSION_DENIED.
