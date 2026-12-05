# UDDIPTO 27 – Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **PII Isolation**: Student mobile numbers are stored exclusively in `privateOrders/{orderId}` and are never written to `publicOrders/{orderId}` (which only stores a masked representation such as `017•••••890`).
2. **Atomic Synchronization**: Creating a document in `publicOrders/{orderId}` requires `privateOrders/{orderId}` to exist in the same transaction (`existsAfter`), and deleting either requires the other to be deleted simultaneously (`!existsAfter`).
3. **Price Integrity**: `NON_ZIPPER` unit price is strictly `670`, `ZIPPER` unit price is strictly `720`, `quantity` is a positive integer `[1..50]`, and `totalPrice == quantity * unitPrice`.
4. **Sequential Serial Uniqueness**: `counters/hoodieOrders.currentSerial` may only increment by `+1` per transaction (`existing().currentSerial + 1`), and `serialNumber` is immutable after creation.
5. **Strict RBAC & Owner Protection**: Client-side creation, updating, or deletion of `admins/{uid}` is strictly denied (`allow create, update, delete: if false;`). Only verified administrators provisioned via Firebase Console (`email_verified == true` + matching `admins/{uid}` document) may write orders, and only `mahisarkar871@gmail.com` with `role == 'owner'` holds owner read-directory privileges.
6. **Immutable Audit Trail**: `activityLogs/{logId}` records can only be created by verified admins with `adminUid == request.auth.uid` and `timestamp == request.time`, and can never be modified or deleted.

## 2. Adversarial "Dirty Dozen" Attack Payloads

1. Unauthenticated guest attempts `create` on `publicOrders/order_x` -> `PERMISSION_DENIED`.
2. Unauthenticated guest attempts `get` or `list` on `privateOrders` -> `PERMISSION_DENIED`.
3. Unauthenticated guest attempts `get` or `list` on `admins` -> `PERMISSION_DENIED`.
4. Non-admin signed-in user attempts `create` on `admins/{theirUid}` with `{ role: "owner" }` -> `PERMISSION_DENIED`.
5. Normal admin attempts `delete` or `update` on initial owner record in `admins` -> `PERMISSION_DENIED`.
6. Admin attempts `create` on `publicOrders/order_x` with forged `unitPrice: 100` for `ZIPPER` -> `PERMISSION_DENIED`.
7. Admin attempts `create` on `publicOrders/order_x` with mismatched `totalPrice: 500` when `quantity: 2, unitPrice: 720` -> `PERMISSION_DENIED`.
8. Admin attempts `create` on `publicOrders/order_x` without an atomic `privateOrders/order_x` write -> `PERMISSION_DENIED`.
9. Admin attempts `update` on `publicOrders/order_x` altering immutable `serialNumber` or `orderId` -> `PERMISSION_DENIED`.
10. Admin attempts `update` on `publicOrders/order_x` injecting a ghost field `extraDiscount: 99` -> `PERMISSION_DENIED`.
11. Unverified-email user claiming `mahisarkar871@gmail.com` (`email_verified: false`) attempts `admins` write -> `PERMISSION_DENIED`.
12. Admin attempts `update` or `delete` on `activityLogs/{logId}` to erase audit history -> `PERMISSION_DENIED`.
