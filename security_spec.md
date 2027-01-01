# TANEEN Security Specification (Payload-First TDD)

## 1. Data Invariants
- Only verified administrators (`isAdmin()`, requiring `request.auth.token.email_verified == true` AND either bootstrapped admin email `takehikmat0@gmail.com` or existence in `/admins/{uid}`) may create, update, or delete articles, categories, scientific sources, media items, products, home settings, or read/manage contact messages.
- Public visitors may ONLY read/list `articles`, `videos`, and `products` where `resource.data.isPublished == true`. Draft or unpublished documents are strictly denied to non-admins.
- `contactMessages` contains PII (`name`, `email`, `message`): public visitors may submit (`create`) only with `status == 'new'`, `createdAt == request.time`, valid types, and strict size limits. Public `get`, `list`, `update`, and `delete` are strictly denied.
- Document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- No shadow/ghost fields are permitted (`hasOnly()` on create and `affectedKeys().hasOnly()` on update).
- Server timestamps (`request.time`) are enforced on `createdAt` and `updatedAt`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unverified Admin Email Spoof**: User with `email: "takehikmat0@gmail.com"` and `email_verified: false` attempts to write `/articles/a1`.
2. **Public Draft Leak**: Unauthenticated visitor attempts `get` on `/articles/draft-1` where `isPublished: false`.
3. **Unfiltered Article List**: Unauthenticated visitor queries `/articles` without `where('isPublished', '==', true)`.
4. **Shadow Field Injection on Article Create**: Admin writes `/articles/a1` with unexpected field `isVerified: true`.
5. **Poisoned Document ID**: Admin attempts write to `/categories/` with a 200-char ID containing invalid characters (`../bad`).
6. **Self-Assigned Admin Escalation**: Regular verified user attempts `create` on `/admins/{ownUid}` with `role: "admin"`.
7. **PII Leak on Contact Messages**: Regular signed-in non-admin user attempts `get` or `list` on `/contactMessages`.
8. **Forged Contact Status**: Public visitor submits `/contactMessages/m1` with `status: "reviewed"`.
9. **Spoofed Timestamp**: Public visitor submits `/contactMessages/m1` with past client timestamp instead of `request.time`.
10. **Oversized Message Bomb**: Public visitor submits `/contactMessages/m1` with 10,000-character `message`.
11. **Non-Admin Category Delete**: Regular signed-in user attempts `delete` on `/categories/honey`.
12. **Author UID Spoofing**: Admin attempts `create` on `/articles/a1` with `authorUid: "someone-else"`.
