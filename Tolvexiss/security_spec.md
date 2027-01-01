# Tolvexis Security Specification

## 1. Data Invariants
1. `/siteSettings/public` is the only publicly readable document (`get` only, no `list`). Only verified administrators (`isAdmin()`) may create or update it, and `updatedAt` must equal `request.time`, with `updatedBy == request.auth.uid`.
2. `/contactInquiries/{inquiryId}` accepts unauthenticated or authenticated `create` submissions strictly enforcing `status == 'new'`, `createdAt == request.time`, `updatedAt == request.time`, exact allowed keys, and string length limits. `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()` to protect visitor PII (emails, phones, project details).
3. `/careerApplications/{applicationId}` accepts public `create` submissions strictly enforcing `status == 'new'`, `createdAt == request.time`, `updatedAt == request.time`, exact allowed keys, and string length limits. `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()` to protect applicant PII.
4. `/admins/{adminUid}` can only be read by the matching authenticated user (`request.auth.uid == adminUid`) or `isSuperAdmin()`. Only `isSuperAdmin()` (verified email match against bootstrapped super-admin list) can list, create, or delete admin entries.
5. All document ID path variables on single-document operations are guarded by `isValidId(id)`.
6. All `email`-based admin checks mandate `request.auth.token.email_verified == true`.
7. Update rules on `contactInquiries` and `careerApplications` restrict non-status fields from mutation and require `updatedAt == request.time`, preserving `createdAt` immutability.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Shadow field on contactInquiry create**: `{ ...validInquiry, isAdmin: true }` → DENIED (`hasOnly`).
2. **Pre-triaged status spoofing on contactInquiry create**: `{ ...validInquiry, status: 'archived' }` → DENIED (`status == 'new'`).
3. **Forged client timestamp on contactInquiry create**: `{ ...validInquiry, createdAt: '2020-01-01T00:00:00Z' }` → DENIED (`== request.time`).
4. **Oversized message payload (DoW)**: `{ ...validInquiry, message: 'A'.repeat(5000) }` → DENIED (`size() <= 2000`).
5. **Public read of PII contactInquiries**: unauthenticated or standard user `get` / `list` on `/contactInquiries` → DENIED (`isAdmin()`).
6. **Public read of PII careerApplications**: unauthenticated or standard user `get` / `list` on `/careerApplications` → DENIED (`isAdmin()`).
7. **Shadow field on careerApplication create**: `{ ...validApp, roleLevel: 'superadmin' }` → DENIED (`hasOnly`).
8. **Invalid ID poisoning**: `get` on `/siteSettings/` with 200-char ID or invalid characters → DENIED (`isValidId`).
9. **Spoofed admin email with `email_verified: false`**: updating `/siteSettings/public` with admin email string but unverified token → DENIED (`email_verified == true`).
10. **Non-admin updating siteSettings**: signed-in standard user updating `/siteSettings/public` social URLs → DENIED (`isAdmin()`).
11. **Self-escalation to `/admins/{uid}`**: standard signed-in user creating `/admins/self` → DENIED (`isSuperAdmin()`).
12. **Immutable field tampering on inquiry update**: admin changing `createdAt` or `email` during status update → DENIED (`affectedKeys().hasOnly(['status', 'updatedAt'])` and `incoming().createdAt == existing().createdAt`).
