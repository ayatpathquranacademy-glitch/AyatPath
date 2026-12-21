# AyatPath Quran Academy — Security Specification

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified document path is denied for read and write.
2. **PII Isolation**: `/enrollments/{enrollmentId}` and `/contactMessages/{messageId}` contain personal data (emails, phone/WhatsApp numbers, names, ages, cities) and MUST NEVER be readable, listable, updatable, or deletable by anonymous or non-admin users.
3. **Enrollment State Integrity**: Public enrollment submissions MUST start with `status == 'pending'`, `adminNotes == ''`, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`). Document ID MUST match `enrollmentId` and conform to `^AP-[0-9]{8}-[A-Z0-9]{6}$`.
4. **Contact Message State Integrity**: Public contact inquiries MUST start with `status == 'new'` and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
5. **Verified Admin RBAC**: Administrative privileges require `request.auth != null && request.auth.token.email_verified == true` AND either primary owner email match (`leadfunnelatics10@gmail.com`) or existence of `/admins/$(request.auth.uid)`. No client-provided claims or profile flags can grant admin access.
6. **Immutability**: `createdAt` and `enrollmentId` cannot be altered after creation.
7. **Strict Schemas**: Every create and update passes `isValid[Entity]()` validation with `hasAll`/`hasOnly` keys, type checks, list bounds, and string length limits.
8. **Public Catalog Read Safety**: `/courses/{courseId}` and `/settings/contact` are public read-only; mutations are strictly restricted to verified admins.

## 2. The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. **Anonymous List Enrollments**: `LIST /enrollments` unauthenticated -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Get Enrollment**: `GET /enrollments/AP-20261221-AB12CD` as verified non-admin user -> `PERMISSION_DENIED`.
3. **Status Shortcutting on Enrollment Create**: `POST /enrollments/AP-20261221-AB12CD` with `"status": "approved"` -> `PERMISSION_DENIED`.
4. **Admin Notes Injection on Create**: `POST /enrollments/AP-20261221-AB12CD` with `"adminNotes": "Fee waived"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field on Enrollment Create**: payload containing extra `"isVerified": true` -> `PERMISSION_DENIED`.
6. **Spoofed Creation Timestamp**: `POST /enrollments/AP-20261221-AB12CD` with client Date instead of `request.time` -> `PERMISSION_DENIED`.
7. **ID Poisoning on Course/Enrollment**: `GET /enrollments/<1500-char-string>` -> `PERMISSION_DENIED`.
8. **Unverified Admin Email Spoof**: `GET /enrollments` with `email == 'leadfunnelatics10@gmail.com'` and `email_verified == false` -> `PERMISSION_DENIED`.
9. **Self-Assigned Admin Escalation**: Non-owner `SET /admins/{ownUid}` -> `PERMISSION_DENIED`.
10. **Public Course Tampering**: Non-admin `UPDATE /courses/quran-reading` changing `feeLabel` -> `PERMISSION_DENIED`.
11. **Value Poisoning on Update**: Admin `UPDATE /enrollments/AP-20261221-AB12CD` setting `age: "twenty"` or `studentName` > 100 chars -> `PERMISSION_DENIED`.
12. **Contact Inquiry Status Hijack**: Public `POST /contactMessages/msg1` with `"status": "replied"` or extra `"priority": "urgent"` -> `PERMISSION_DENIED`.
