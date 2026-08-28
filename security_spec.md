# Security Specification for ShopSphere 100-Member Limit & Access Control

## 1. Data Invariants
1. **Maximum 100 Registered Members**: The system document `/system/config` holds `memberCount` and `maxMembers: 100`. No new user can be created in `/users/{userId}` if `memberCount >= maxMembers`.
2. **Atomic Registration**: When a new user registers (via Email/Password or Google Sign-In), the user document creation in `/users/{userId}` and the increment on `/system/config.memberCount` must occur atomically.
3. **Role Elevation Prevention**: Normal users cannot set or escalate their role to `ADMIN` or alter `maxMembers`.
4. **Existing Users Preserved**: Existing users are not blocked when `memberCount == 100`. Their login updates only their profile/last login, not the counter.
5. **Admin Deletion & Decrement**: When an admin deletes a user, the counter is atomically decremented by 1, freeing up a membership slot.

## 2. The Dirty Dozen Attack Payloads & Protections
1. **Payload 1 (101st Member Bypass)**: An unauthorized client attempts to write `/users/user101` when `/system/config.memberCount == 100`.
   - *Result*: PERMISSION_DENIED. Firestore rule requires `getAfter(/databases/$(database)/documents/system/config).data.memberCount <= 100`.
2. **Payload 2 (Un-atomic User Write)**: A client creates `/users/attacker` without incrementing `/system/config`.
   - *Result*: PERMISSION_DENIED. Rule checks `getAfter(/databases/$(database)/documents/system/config).data.memberCount == get(/databases/$(database)/documents/system/config).data.memberCount + 1`.
3. **Payload 3 (Config Manipulation)**: A standard user tries to directly write `{ maxMembers: 9999, memberCount: 0 }` to `/system/config`.
   - *Result*: PERMISSION_DENIED. Rule strictly restricts arbitrary updates on `/system/config` to Admin, or atomic +1 increment constrained to `<= 100`.
4. **Payload 4 (Role Escalation)**: A standard user attempts to create their profile with `role: "ADMIN"`.
   - *Result*: PERMISSION_DENIED unless authorized admin email or admin document exists.
5. **Payload 5 (Non-Owner Profile Overwrite)**: User A attempts to write to `/users/userB`.
   - *Result*: PERMISSION_DENIED (`isOwner(userId)` fails).
6. **Payload 6 (Cart Spoofing)**: User A attempts to access `/cart/userB`.
   - *Result*: PERMISSION_DENIED.
7. **Payload 7 (Wishlist Hijack)**: User A attempts to access `/wishlist/userB`.
   - *Result*: PERMISSION_DENIED.
8. **Payload 8 (Order Data Tampering)**: User A attempts to read another user's order without matching userId or admin credentials.
   - *Result*: PERMISSION_DENIED.
9. **Payload 9 (Product Catalog Deletion)**: Unauthenticated user attempts to delete `/products/prod1`.
   - *Result*: PERMISSION_DENIED (`isSignedIn()` fails).
10. **Payload 10 (Coupons Manipulation)**: Unauthenticated user tries to create or delete coupons.
    - *Result*: PERMISSION_DENIED.
11. **Payload 11 (Oversized Document ID Injection)**: Client sends 2KB ID string to `/users/{userId}`.
    - *Result*: PERMISSION_DENIED (`isValidId` check).
12. **Payload 12 (Direct Decrement by Non-Admin)**: Standard user attempts to decrease `memberCount` in `/system/config`.
    - *Result*: PERMISSION_DENIED.
