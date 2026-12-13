# BrandIt API – Member 1: Authentication, Profiles & Admin

**Base URL:** `http://localhost:5000/api`
**Owner:** Member 1 · **Data owned:** `User`, `BrandProfile`, `CreatorProfile`

All responses use the team format:

```json
{ "success": true, "message": "…", "data": { } }
```

Validation errors also include `errors: [{ "field": "profile.city", "message": "City is required" }]`.
List endpoints add `pagination: { page, limit, total, totalPages }`.

---

## 1. Setup

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.
2. Create the first admin (public sign-up can never create admins):

   ```bash
   cd backend
   npm run seed:admin      # uses ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD from .env
   ```
3. `npm run dev`

**Tests:** `MONGO_URI_TEST="<a throwaway database URI>" npm run test:member1`
(the test wipes the users/profile collections in that database, so never point it at the real one).

---

## 2. Authentication for other modules (Members 2–4)

Send the token on every protected request:

```
Authorization: Bearer <token>
```

Use the shared middleware in place of `devAuth`:

```js
const { protect, authorize } = require("../../../../middleware/authMiddleware");

router.use(protect);                                   // any logged-in user
router.post("/", authorize("BRAND"), controller.create); // role-restricted
```

After `protect`, `req.user` is:

```js
{ id: "675a…", role: "BRAND" | "CREATOR" | "ADMIN", name, email, status }
```

`id` is a string and `role` is uppercase, which is the same shape as `devAuth`, so existing controllers (`req.user.id`, `req.user.role`) need no changes.

| Situation | Status |
|---|---|
| No / malformed / expired token | 401 |
| Password changed after token was issued | 401 |
| Account suspended | 403 |
| Wrong role for `authorize(...)` | 403 |

**Referencing users:** always store the **User `_id`** (`ref: "User"`), never a profile `_id`. To show creator/brand details, look up `CreatorProfile` / `BrandProfile` by `userId`.

---

## 3. Data models

### User
| Field | Type | Notes |
|---|---|---|
| name | String | 2–80 chars |
| email | String | unique, lowercase |
| password | String | bcrypt (12 rounds), never returned |
| role | `BRAND` \| `CREATOR` \| `ADMIN` | |
| status | `ACTIVE` \| `SUSPENDED` | default ACTIVE |
| statusReason | String | set when suspended |
| lastLoginAt, passwordChangedAt, createdAt, updatedAt | Date | |

### BrandProfile
`userId` (unique), `businessName`*, `city`*, `category`, `address`, `phone`, `website`, `description`, `logoUrl`, `socialLinks { instagram, facebook, linkedin }`

### CreatorProfile (Member 3: filter on these)
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | unique |
| displayName* | String | defaults to user's name |
| city* | String | indexed with categories |
| categories | [String] | up to 10 |
| languages | [String] | |
| platforms | [{ platform, handle, url, followers }] | platform ∈ INSTAGRAM, YOUTUBE, FACEBOOK, X, LINKEDIN, OTHER |
| totalFollowers | Number | auto-summed from platforms, indexed |
| bio, phone, avatarUrl | String | phone hidden from other users |
| verification.status | `UNVERIFIED` \| `PENDING` \| `VERIFIED` \| `REJECTED` | indexed |
| verification.requestedAt / reviewedAt / reviewedBy / note | | |

---

## 4. Auth endpoints

### POST /auth/register · Public
```json
{
  "name": "Asha Verma",
  "email": "asha@ashabakery.in",
  "password": "Bakery2026",
  "role": "BRAND",
  "profile": { "businessName": "Asha's Bakery", "city": "Panchkula", "category": "Food & Beverage", "phone": "+91 98765 43210" }
}
```
Creator example: `"role": "CREATOR", "profile": { "city": "Chandigarh", "categories": ["Food"], "platforms": [{ "platform": "INSTAGRAM", "handle": "@rohaneats", "followers": 4200 }] }`

Rules: password 8+ chars with a letter and a number; role must be BRAND or CREATOR; brands need `businessName` + `city`; creators need `city`.
**201** → `data: { token, user, profile }` · **400** validation · **409** email exists

### POST /auth/login · Public (10 attempts / 15 min per IP)
`{ "email", "password" }` → **200** `data: { token, user, profile }` · **401** invalid credentials (same message for unknown email) · **403** suspended

### GET /auth/me · Logged in
**200** `data: { user, profile }`

### POST /auth/logout · Logged in
**200**. JWTs are stateless, so the client deletes its stored token.

### POST /auth/forgot-password · Public (5 / 15 min)
`{ "email" }` → always **200** with the same message.
Email sending is not wired up yet. Outside production the response includes `data.devResetToken` and the reset link is logged to the server console.

### POST /auth/reset-password/:token · Public
`{ "password" }` → **200** `data: { token, user, profile }` · **400** invalid/expired (links last 15 min, single use). Logs out all other sessions.

### PATCH /auth/change-password · Logged in
`{ "currentPassword", "newPassword" }` → **200** `data: { token }` (old tokens stop working) · **401** wrong current password

---

## 5. User / profile endpoints

### PATCH /users/profile · Logged in
```json
{ "name": "Rohan Singh", "profile": { "bio": "Food reviewer", "platforms": [ … ] } }
```
Only whitelisted fields are applied; `role`, `status`, `email` and `verification` are ignored. **200** `data: { user, profile }`

### GET /users/:id · Logged in
Public view of a user and their profile. `email`, `status` and `phone` are only included for the user themselves or an admin. Suspended users return 404 to non-admins.

### POST /users/profile/verification-request · CREATOR
Moves verification to `PENDING`. Requires at least one platform. **409** if already pending or verified.

---

## 6. Admin endpoints (ADMIN only)

### GET /admin/stats
`data: { totalUsers, usersByRole, usersByStatus, creatorVerification, newUsersLast7Days }`

### GET /admin/users
Query: `role`, `status`, `search` (name/email), `page`, `limit` (max 100). Each user includes its `profile`.

### PATCH /admin/users/:id/status
`{ "status": "SUSPENDED", "reason": "Spam campaigns" }` or `{ "status": "ACTIVE" }`.
Admins cannot change their own status or another admin's. Suspended users are blocked immediately, including tokens they already hold.

### GET /admin/creators
Query: `status` (default `PENDING`; or VERIFIED, REJECTED, UNVERIFIED, ALL), `city`, `page`, `limit`. Oldest requests first; `userId` is populated with name/email.

### PATCH /admin/creators/:id/verify
`:id` is the creator's **User id**.
`{ "status": "VERIFIED" }`, `{ "status": "REJECTED", "note": "Reason shown to the creator" }` (note required), or `{ "status": "UNVERIFIED" }` to revoke.

---

## 7. Frontend integration

```js
import { useAuth, ProtectedRoute, apiClient } from "../member1";

const { user, isAuthenticated } = useAuth();   // user.role, user._id
await apiClient.get("/campaigns");             // JWT attached automatically
```

Protect pages in `App.jsx`:

```jsx
<Route element={<ProtectedRoute roles={["BRAND"]} />}>
  <Route path="/campaigns/new" element={<CreateCampaign />} />
</Route>
```

Pages: `/login`, `/register` (`?role=creator` preselects), `/forgot-password`, `/reset-password/:token`, `/profile`, `/admin`, `/admin/users`, `/admin/creators`.
After login, admins go to `/admin` and everyone else to `/profile`. Change `homePathForRole` in `features/member1/utils/roles.js` once brand/creator dashboards exist.
