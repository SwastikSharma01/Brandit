# BrandIt API Documentation

## 1. Overview

This document describes the Campaign Management and Application Management APIs developed for BrandIt.

**Base URL:** `http://localhost:5000/api`

**Backend:** Node.js, Express.js, MongoDB, Mongoose

**Authentication:** Temporary development authentication middleware (`devAuth`). This will be replaced by Member 1's JWT authentication middleware during integration.

All request bodies should use JSON.

---

# 2. Development Authentication

Currently, the backend uses a temporary authentication middleware.

Include these headers in Postman:

| Header | Description |
|---|---|
| `Content-Type` | `application/json` |
| `x-dev-role` | `BRAND`, `CREATOR` or `ADMIN` |
| `x-dev-user-id` | Optional custom user ID for testing |

Default development IDs:

| Role | Default ID |
|---|---|
| BRAND | `675a12345678901234567890` |
| CREATOR | `675a12345678901234567891` |
| ADMIN | `675a12345678901234567890` |

**Important:** Development authentication is temporary and must not be used in production.

---

# 3. Campaign Management APIs

Campaign management allows brands to create, view, update, filter and delete marketing campaigns.

## 3.1 Create Campaign

**Endpoint:** `POST /campaigns`

**Access:** BRAND

Creates a new campaign.

### Request Body

```json
{
  "title": "Instagram Promotion",
  "description": "Looking for creators to promote our new product.",
  "category": "Technology",
  "city": "Panchkula",
  "budget": 5000,
  "collaborationType": "PAID",
  "deliverables": [
    "Instagram Reel",
    "Instagram Story"
  ],
  "minFollowers": 1000,
  "maxFollowers": 10000,
  "preferredLanguage": "English",
  "applicationDeadline": "2027-01-15"
}
```

The backend automatically assigns the authenticated brand ID.

### Success Response

**Status:** `201 Created`

```json
{
  "success": true,
  "message": "Campaign created successfully",
  "data": {}
}
```

The data object contains the created campaign.

---

## 3.2 Get All Campaigns

**Endpoint:** `GET /campaigns`

**Access:** Authenticated users

Retrieves campaigns with optional filters and pagination.

### Query Parameters

| Parameter | Description |
|---|---|
| `city` | Filter by city |
| `category` | Filter by category |
| `collaborationType` | PAID or BARTER |
| `minBudget` | Minimum campaign budget |
| `maxBudget` | Maximum campaign budget |
| `minFollowers` | Minimum creator follower filter |
| `maxFollowers` | Maximum creator follower filter |
| `status` | ACTIVE, PAUSED or CLOSED |
| `page` | Page number |
| `limit` | Results per page (maximum 50) |

By default, only ACTIVE campaigns are returned.

### Example Request

`GET /campaigns?city=Panchkula&minBudget=1000&maxBudget=10000&page=1&limit=10`

### Success Response

**Status:** `200 OK`

```json
{
  "success": true,
  "message": "Campaigns fetched successfully",
  "data": [],
  "pagination": {
    "total": 10,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

## 3.3 Get Campaign By ID

**Endpoint:** `GET /campaigns/:id`

**Access:** Authenticated users

Retrieves a specific campaign using its MongoDB ObjectId.

### Example Request

`GET /campaigns/6b1e48f75603d0f21cf8bda2`

### Responses

- `200 OK` — Campaign retrieved.
- `400 Bad Request` — Invalid campaign ID.
- `404 Not Found` — Campaign does not exist.

---

## 3.4 Update Campaign

**Endpoint:** `PATCH /campaigns/:id`

**Access:** Campaign-owning BRAND

Updates an existing campaign.

Only the campaign owner can update it.

### Request Body

```json
{
  "title": "Updated Instagram Promotion",
  "budget": 7000,
  "city": "Chandigarh"
}
```

Only supported fields are updated.

Supported fields:

- title
- description
- category
- city
- budget
- collaborationType
- deliverables
- minFollowers
- maxFollowers
- preferredLanguage
- applicationDeadline

### Responses

- `200 OK` — Campaign updated.
- `400 Bad Request` — Invalid input.
- `403 Forbidden` — User is not a brand.
- `404 Not Found` — Campaign not found or requester does not own it.

---

## 3.5 Delete Campaign

**Endpoint:** `DELETE /campaigns/:id`

**Access:** Campaign-owning BRAND

Deletes a campaign.

### Responses

- `200 OK` — Campaign deleted.
- `400 Bad Request` — Invalid campaign ID.
- `403 Forbidden` — User is not a brand.
- `404 Not Found` — Campaign not found or requester does not own it.

---

## 3.6 Update Campaign Status

**Endpoint:** `PATCH /campaigns/:id/status`

**Access:** Campaign-owning BRAND

Updates the campaign status.

### Request Body

```json
{
  "status": "PAUSED"
}
```

Allowed statuses:

- ACTIVE
- PAUSED
- CLOSED

### Responses

- `200 OK` — Status updated.
- `400 Bad Request` — Invalid status or campaign ID.
- `403 Forbidden` — User is not a brand.
- `404 Not Found` — Campaign not found or requester is unauthorized.

---

# 4. Application Management APIs

Application management allows creators to apply to campaigns and brands to manage incoming applications.

## 4.1 Apply To Campaign

**Endpoint:** `POST /campaigns/:id/apply`

**Access:** CREATOR

Allows a creator to apply to a campaign.

### Request Body

```json
{
  "proposal": "I am interested in promoting your product through engaging Instagram content.",
  "proposedPrice": 3000
}
```

### Business Rules

- Campaign must exist.
- Campaign must have ACTIVE status.
- Application deadline must not have passed.
- A creator cannot apply to the same campaign twice.
- Proposal must contain 20–1500 characters.
- Proposed price cannot be negative.

### Responses

- `201 Created` — Application submitted.
- `400 Bad Request` — Invalid application or duplicate application.
- `403 Forbidden` — User is not a creator.
- `500 Internal Server Error` — Unexpected server error.

---

## 4.2 Get Applications For A Campaign

**Endpoint:** `GET /campaigns/:id/applications`

**Access:** Campaign-owning BRAND

Retrieves all applications submitted for a specific campaign.

### Query Parameters

| Parameter | Description |
|---|---|
| `status` | Optional application status filter |

Allowed statuses:

- PENDING
- SHORTLISTED
- ACCEPTED
- REJECTED
- WITHDRAWN

### Example Request

`GET /campaigns/6b1e48f75603d0f21cf8bda2/applications?status=PENDING`

### Success Response

**Status:** `200 OK`

```json
{
  "success": true,
  "message": "Applications fetched successfully",
  "data": []
}
```

Only the campaign-owning brand can access its applications.

---

## 4.3 Get My Applications

**Endpoint:** `GET /applications/my`

**Access:** CREATOR

Retrieves all applications submitted by the authenticated creator.

### Query Parameters

| Parameter | Description |
|---|---|
| `status` | Optional application status filter |

### Example Request

`GET /applications/my?status=PENDING`

### Success Response

**Status:** `200 OK`

```json
{
  "success": true,
  "message": "Applications fetched successfully",
  "data": []
}
```

---

## 4.4 Update Application Status

**Endpoint:** `PATCH /applications/:id/status`

**Access:** Campaign-owning BRAND

Allows a brand to update an application's status.

### Request Body

```json
{
  "status": "SHORTLISTED"
}
```

Allowed transitions:

| Current Status | Allowed Next Status |
|---|---|
| PENDING | SHORTLISTED |
| PENDING | ACCEPTED |
| PENDING | REJECTED |
| SHORTLISTED | ACCEPTED |
| SHORTLISTED | REJECTED |

Invalid status transitions are rejected.

### Responses

- `200 OK` — Application status updated.
- `400 Bad Request` — Invalid status or transition.
- `403 Forbidden` — Unauthorized access.
- `404 Not Found` — Application not found or unauthorized.

---

## 4.5 Withdraw Application

**Endpoint:** `PATCH /applications/:id/withdraw`

**Access:** CREATOR

Allows a creator to withdraw their application.

### Business Rules

Applications can only be withdrawn when their current status is:

- PENDING
- SHORTLISTED

The resulting status becomes WITHDRAWN.

### Responses

- `200 OK` — Application withdrawn.
- `400 Bad Request` — Application cannot be withdrawn in its current state.
- `403 Forbidden` — User is not a creator.
- `404 Not Found` — Application not found or unauthorized.

---

# 5. Data Models

## 5.1 Campaign Model

| Field | Type | Description |
|---|---|---|
| title | String | Campaign title |
| description | String | Campaign description |
| category | String | Campaign category |
| city | String | Target city |
| budget | Number | Campaign budget |
| collaborationType | String | PAID or BARTER |
| deliverables | Array | Required content deliverables |
| minFollowers | Number | Minimum creator followers |
| maxFollowers | Number | Maximum creator followers |
| preferredLanguage | String | Preferred language |
| applicationDeadline | Date | Application deadline |
| status | String | ACTIVE, PAUSED or CLOSED |
| brandId | ObjectId | Reference to owning User |

Campaign documents also include `createdAt` and `updatedAt` timestamps.

## 5.2 Application Model

| Field | Type | Description |
|---|---|---|
| campaignId | ObjectId | Reference to Campaign |
| creatorId | ObjectId | Reference to User |
| proposal | String | Creator's proposal |
| proposedPrice | Number | Creator's proposed price |
| status | String | Application status |

Application documents also include `createdAt` and `updatedAt` timestamps.

A unique compound index on `campaignId` and `creatorId` prevents duplicate applications.

---

# 6. Application Status Lifecycle

Application statuses:

- PENDING
- SHORTLISTED
- ACCEPTED
- REJECTED
- WITHDRAWN

The application lifecycle is controlled by business rules in the application service.

Creators can withdraw pending or shortlisted applications. Brands can shortlist, accept or reject eligible applications.

---

# 7. HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request or validation failure |
| 403 | Insufficient permissions |
| 404 | Resource not found or ownership check failed |
| 500 | Unexpected server error |

---

# 8. Integration Requirements

The current development authentication middleware is temporary.

During final integration:

1. Replace `devAuth` with Member 1's JWT authentication middleware.
2. Ensure the authenticated user contains a consistent `id` and `role`.
3. Confirm the User model name and ObjectId references with Member 1.
4. Coordinate campaign discovery integration with Member 3.
5. Coordinate application and collaboration workflows with Member 4.
6. Ensure all modules use the same MongoDB connection.

**Important:** Razorpay payments, messaging and collaboration management are handled by Member 4 and are not implemented by these Member 2 endpoints.

---

# 9. Module Ownership

**Member 2 — Campaign & Application Management**

Responsibilities:

- Campaign creation and management.
- Campaign filtering and pagination.
- Campaign ownership validation.
- Creator campaign applications.
- Duplicate application prevention.
- Application status management.
- Application withdrawal.
- Application access control.