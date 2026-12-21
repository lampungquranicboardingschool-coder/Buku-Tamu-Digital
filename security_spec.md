# Security Specification — LQBS Digital Guestbook

## 1. Data Invariants
1. Public kiosk visitors may **only** create a new `visitors/{visitorId}` document with `status == 'CHECK-IN'`, server-verified `checkInAt == request.time`, `checkOutAt == null`, `durationMinutes == null`, and `checkedOutBy == null`.
2. Public visitors **cannot** read (`get` or `list`), update, or delete any `visitors` or `visitor_media` document (strict PII protection).
3. Every `visitor_media/{visitorId}` creation requires an atomic matching `visitors/{visitorId}` document verified via `existsAfter()` and `getAfter()` with matching `regNumber`.
4. Only verified staff (`petugas` or `admin`) with `email_verified == true` may read/list visitors and perform `CHECK-OUT` updates (`affectedKeys().hasOnly(['status', 'checkOutAt', 'checkOutTimeText', 'durationMinutes', 'checkedOutBy', 'updatedAt'])`).
5. Only verified administrators (`admin` or bootstrapped school email `lampungquranicboardingschool@gmail.com`) may edit full visitor records, delete visitors/media, modify `settings/public_config`, and manage `staff` / `staff_invites`.
6. Once a visitor reaches terminal status `'CHECK-OUT'`, `petugas` cannot revert or mutate the record; only `admin` can perform corrections.
7. Users cannot self-assign `admin` or `petugas` roles on `staff/{uid}`; creation requires either bootstrapped admin email verification or a matching active `staff_invites/{emailKey}` document.
8. All document IDs match `^[a-zA-Z0-9_\-]+$` with length `<= 128`, and every string field enforces explicit `.size()` bounds.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Public PII Scrape**: Unauthenticated `list` on `/visitors` -> DENIED.
2. **Public Single Read**: Unauthenticated `get` on `/visitors/{id}` -> DENIED.
3. **Shadow Field Injection**: Public `create` on `/visitors/{id}` with extra field `"isAdmin": true` -> DENIED (`hasOnly`).
4. **Spoofed Check-In Status**: Public `create` with `"status": "CHECK-OUT"` -> DENIED.
5. **Client Timestamp Forgery**: Public `create` with backdated `"checkInAt"` != `request.time` -> DENIED.
6. **ID Poisoning**: Public `create` with 150-char invalid `visitorId` containing spaces/dots -> DENIED (`isValidId`).
7. **Orphan Media Upload**: Public `create` on `/visitor_media/{orphanId}` without matching `/visitors/{orphanId}` in batch -> DENIED (`existsAfter`).
8. **Media Bomb**: Public `create` on `/visitor_media/{id}` with `photoData` > 260,000 bytes -> DENIED.
9. **Self-Assigned Admin**: Authenticated non-invited user `create` on `/staff/{uid}` with `"role": "admin"` -> DENIED.
10. **Email Spoofing**: Token with `email: "lampungquranicboardingschool@gmail.com"` and `email_verified: false` -> DENIED.
11. **Petugas Privilege Escalation**: `petugas` updating `fullName` or `notes` on `/visitors/{id}` -> DENIED (`affectedKeys().hasOnly(...)`).
12. **Terminal State Tampering**: `petugas` modifying a record whose existing status is `'CHECK-OUT'` -> DENIED.
