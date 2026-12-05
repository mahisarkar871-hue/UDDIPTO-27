# UDDIPTO 27 – Hoodie Order Management System (Firebase Spark Plan)

Production-ready batch hoodie ordering and management platform for **Rangpur Government College (HSC 2027)** built to run **100% on the free Firebase Spark Plan** with zero Cloud Functions or paid billing requirements.

## Core Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend / Database**: Firebase Authentication (Email/Password + Google), Cloud Firestore (`ai-studio-ca108a34-b2a6-47e5-b093-256517e97bc6`), Firebase Hosting (Spark Free Tier)
- **Zero-Trust Security**:
  - Client-side creation, updating, or deletion of `admins/*` documents is **permanently blocked** (`allow create, update, delete: if false;`).
  - **Manual Owner Provisioning**: The verified owner (`mahisarkar871@gmail.com`) signs in to retrieve their Firebase Auth UID and creates `admins/{UID}` (`role: "owner"`) directly in the Firebase Console.
  - **PII Split Collections**: `publicOrders` stores only `maskedMobileNumber`; `privateOrders` stores complete phone numbers readable exclusively by verified Admins.
  - **Atomic Serial Counter**: `counters/hoodieOrders` increments sequentially inside Firestore transactions alongside order creation.

---

## 1. Manual Owner Provisioning Guide (Spark Plan)

### Step A — Enable Email/Password & Verify Owner Account
1. Open **Firebase Console** → Project `gen-lang-client-0463967877` → **Authentication → Users**.
2. Ensure **Email/Password** is enabled under **Sign-in method**.
3. Create or locate user `mahisarkar871@gmail.com` and verify their email (`emailVerified: true`).
   - Alternatively, sign in on the UDDIPTO 27 login screen with `mahisarkar871@gmail.com` (and use **Resend Verification Email** if not yet verified).
4. Copy the user's **UID** from Firebase Console or from the **Manual Owner Provisioning** card shown right after signing in.

### Step B — Create `admins/{UID}` in Firebase Console
1. Open **Firebase Console → Firestore Database** and select database **`ai-studio-ca108a34-b2a6-47e5-b093-256517e97bc6`**.
2. Start collection **`admins`**.
3. Set **Document ID** to the exact copied **UID**.
4. Add the following fields:
   - `uid` *(string)*: `<OWNER_UID>`
   - `email` *(string)*: `mahisarkar871@gmail.com`
   - `role` *(string)*: `owner`
   - `displayName` *(string)*: `UDDIPTO 27 Owner`
   - `createdAt` *(timestamp)*: *(current date/time)*
   - `createdBy` *(string)*: `firebase-console`
5. Click **Verify & Enter Admin** on the UDDIPTO 27 gateway (or refresh) to access the full Admin Dashboard.

### Step C — Authorizing or Revoking Co-Admins
Because `admins/*` writes are locked on the client for security:
- **To add a co-admin**: Ensure their email is verified in **Firebase Authentication**, copy their UID, and add `admins/{UID}` with `role: "admin"`, `uid`, `email`, `createdAt`, and `createdBy` in Firestore Console.
- **To revoke an admin**: Delete their `admins/{UID}` document in Firestore Console.

---

## 2. Firebase Hosting & Rules Deployment (Free Spark Tier)

```bash
# 1. Authenticate Firebase CLI locally
firebase login
firebase use gen-lang-client-0463967877

# 2. Build the production frontend
npm install
npm run build

# 3. Deploy Firestore rules, indexes, and static Hosting bundle
firebase deploy --only firestore:rules,firestore:indexes,hosting
```

---

## 3. Spark Plan Design Notes & Limitations

- **No Server-Side Cloud Functions**: Admin additions/removals and initial owner provisioning are performed manually in the Firebase Console instead of via `httpsCallable` Cloud Functions.
- **Spark Quotas**: Cloud Firestore and Firebase Hosting operate under Firebase's Spark free daily read/write/bandwidth quotas, which are well above typical HSC batch order volumes.

---

## 4. Local Verification Commands

```bash
npm install
npx eslint firestore.rules
npx vitest run
npm run lint
npm run build
```

UDDIPTO 27 | HSC 2027 | Rangpur Government College
