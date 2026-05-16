# Security Specification - Radar de Ofertas

## Data Invariants
1. **User Profile**: Every user must have a unique profile linked to their `auth.uid`. XP and level are system-managed but updated via client (for this demo).
2. **Stores**: Can be created by any authenticated user. Must have a name and location.
3. **Offers**: Must be linked to an existing Store ID. Must have a creator ID matching the current user.
4. **Verifications**: Must be linked to an existing Offer ID. A user can only vote once per offer (enforced by subcollection structure where `verificationId` should ideally be `userId`).

## The "Dirty Dozen" Payloads (Attack Vectors)

| ID | Target | Intent | Payload | Expected Result |
|----|--------|--------|---------|-----------------|
| 1 | /users/{otherUid} | Identity Spoofing | `{ "uid": "{otherUid}", "xp": 9999 }` | PERMISSION_DENIED |
| 2 | /users/{myUid} | Privilege Escalation | `{ "xp": 1000000, "level": "God" }` (partial update attempt) | PERMISSION_DENIED |
| 3 | /offers/{id} | Orphaned Write | `{ "storeId": "non-existent-store", ... }` | PERMISSION_DENIED |
| 4 | /offers/{id} | Identity Spoofing | `{ "creatorId": "{otherUid}", ... }` | PERMISSION_DENIED |
| 5 | /offers/{id} | Resource Poisoning | `{ "productName": "A" * 2000, ... }` | PERMISSION_DENIED |
| 6 | /offers/{id} | Temporal Spoofing | `{ "createdAt": "2020-01-01...", ... }` | PERMISSION_DENIED |
| 7 | /offers/{id} | Value Poisoning | `{ "price": -10.50, ... }` | PERMISSION_DENIED |
| 8 | /offers/{id} | Shadow Field Injection | `{ ..., "isVerified": true }` | PERMISSION_DENIED |
| 9 | /offers/{id}/verifications/{id} | Identity Spoofing | `{ "userId": "{otherUid}", ... }` | PERMISSION_DENIED |
| 10 | /stores/{id} | Anonymous Write | (Create store without auth) | PERMISSION_DENIED |
| 11 | /offers/{id} | State Shortcutting | `{ "signal": "green" }` (on an expired/hidden offer) | PERMISSION_DENIED |
| 12 | /offers/{id} | Resource Exhaustion | `{ "storeName": "A" * 5000, ... }` | PERMISSION_DENIED |

## Technical Implementation Notes
- Use `exists()` to verify Store existence during Offer creation.
- Use `affectedKeys().hasOnly()` for XP updates.
- Use `request.time` for all timestamps.
