# CareerOS Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants & Master Source of Truth

1. **Master Source of Truth (`users/{userId}`)**:
   - Every student owns a single root profile document at `/users/{userId}` where `userId == request.auth.uid` and `ownerId == request.auth.uid`.
   - Sub-collections (`roadmaps`, `projects`, `opportunities`, `checkins`) cannot be read (single-doc), created, updated, or deleted unless the parent `/users/{userId}` document exists and its `ownerId == request.auth.uid` (Master Gate).
2. **Strict PII & Tenant Isolation**:
   - No blanket `allow read: if isSignedIn();` rules exist anywhere in the ruleset.
   - `users` disables `allow list` entirely so accounts cannot be enumerated.
   - Sub-collection `list` operations (`projects`, `opportunities`, `checkins`) strictly enforce `resource.data.ownerId == request.auth.uid` without issuing `get()`/`exists()` calls inside `allow list` (preventing O(n) read amplification).
3. **Verified Identity & Immutability**:
   - All writes require `request.auth != null && request.auth.token.email_verified == true`.
   - `ownerId` and `createdAt` are immutable across all updates.
   - `createdAt` and `updatedAt` must equal `request.time` (server timestamps only).
4. **Volumetric Bounds & ID Hardening**:
   - Every single-document path variable is checked with `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `1..128` chars).
   - Every string field has an explicit `.size()` bound and every list field has an explicit `.size()` bound plus element-0 type verification.
5. **Terminal State Locking**:
   - Once a `StudioProject` reaches `status == 'completed'` or a `SavedOpportunity` reaches `status == 'Completed'`, no content or status fields may be altered (only an idempotent `updatedAt` sync heartbeat is permitted).
   - `AgentCheckin` documents are strictly append-only (`allow update: if false`).

## 2. The "Dirty Dozen" Adversarial Payloads

All 12 payloads below MUST evaluate to `PERMISSION_DENIED`:

1. **Unauthenticated Profile Read (`GET /users/uid_alice`)**: `auth: null`.
2. **Cross-Tenant Profile Read (`GET /users/uid_bob` as `uid_alice`)**: Violates PII isolation.
3. **Unverified Email Write (`CREATE /users/uid_alice` with `email_verified: false`)**: Violates email verification gate.
4. **Shadow Field Injection (`CREATE /users/uid_alice` with `{ ..., isAdmin: true }`)**: Violates `keys().hasOnly(...)`.
5. **Identity Spoofing (`CREATE /users/uid_alice/projects/proj_1` with `ownerId: "uid_bob"`)**: Violates `incoming().ownerId == request.auth.uid`.
6. **Orphaned Sub-Collection Write (`CREATE /users/uid_alice/roadmaps/current` when `/users/uid_alice` does not exist)**: Violates Master Gate `exists(...)`.
7. **ID Poisoning (`CREATE /users/uid_alice/projects/bad$id!with/junk`)**: Violates `isValidId(projectId)`.
8. **Denial-of-Wallet Oversized String (`UPDATE /users/uid_alice` with `name` of 5,000 chars)**: Violates `name.size() <= 120`.
9. **Unbounded Array / Type Poisoning (`UPDATE /users/uid_alice` with `currentSkills: [12345]` or 40 items)**: Violates Total Array Guard.
10. **Immutable Timestamp / Owner Tampering (`UPDATE /users/uid_alice` modifying `createdAt` or `ownerId`)**: Violates Immortal Field Rule and `affectedKeys().hasOnly(...)`.
11. **Terminal State Mutation (`UPDATE /users/uid_alice/projects/proj_done` changing `status` from `'completed'` back to `'in_progress'`)**: Violates Terminal State Locking.
12. **Unfiltered Collection Scraping (`LIST /users/uid_bob/projects` as `uid_alice` or without `ownerId` match)**: Violates Secure List Query enforcement.

## 3. Red Team Audit Checklist (Phase 5)

- **Shadow Update Test**: Every entity enforces `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` + `isValid[Entity](incoming())` on update. PASS.
- **Email Spoofing Test**: No email-string admin shortcuts exist; all writes check `request.auth.token.email_verified == true`. PASS.
- **PII Blanket Test**: `/users/{userId}` restricts `get` strictly to `isOwner(userId)` and denies `list`. PASS.
- **Query Trust Test**: Every `allow list` explicitly requires `isSignedIn() && isOwner(userId) && resource.data.ownerId == request.auth.uid`. PASS.
- **Value Poisoning Test**: Every `allow update` begins with `isVerified() && isValidId(...) && isValid[Entity](incoming())` before evaluating action branches. PASS.
