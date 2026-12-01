# Team Management API — Frontend Contract

**Audience:** Omar (backend)  
**Scope:** Endpoints required by the current Team Management screen in `plant-green-web`.  
**Status:** The UI currently uses `MockTeamService`; these are the wire contracts for replacing it with the real API.

This contract follows the supplied Plant Green Team Management API reference, while matching the DTOs and operations the frontend currently consumes. The frontend source of truth is `plant-green-web/src/features/team/types/team.dto.ts` and `plant-green-web/src/features/team/services/team.service.ts`.

## 1. Protocol and conventions

- API prefix in the supplied reference: `/api/v1`.
- The frontend `apiClient` currently defaults `VITE_API_BASE_URL` to `http://localhost:3000/api`. For this API version, configure it to the backend origin plus `/api/v1`, for example `http://localhost:3000/api/v1`. Endpoint paths below are relative to that prefix.
- JSON requests and responses use `Content-Type: application/json`.
- Protected routes require `Authorization: Bearer <access_token>`. The frontend adds the current access token through its shared API client.
- The shared client refreshes an expired session with `POST /auth/refresh`, sends the refresh cookie with credentials, and expects `{ "accessToken": "..." }`. The existing client marks this contract as a placeholder, so confirm it with the backend or update the client before integration.
- Use the authenticated caller's account scope. Do not accept `account_id` from the client.
- IDs are opaque strings. Timestamps are ISO 8601 UTC strings.
- Use `Accept-Language: en` or `ar` where localized responses are needed.
- Collection routes use `?page=1&limit=100` (maximum 100) and respond with `{ "data": [...], "meta": { "page": 1, "limit": 100, "total": 123 } }`.
- The current Team service returns complete arrays and the screen filters them locally. The live frontend adapter must fetch and combine all pages before resolving `getMembers`, `getRoles`, or `getFarms`; returning only page one would make the screen silently incomplete.

## 2. Endpoints needed by the current screen

| Method | Path | Permission | Frontend operation |
|---|---|---|---|
| `GET` | `/team/members` | `team.view` | Load members and status counts |
| `GET` | `/team/roles` | `team.view` | Load roles and permissions |
| `GET` | `/team/farm-options` | `team.invite` | Load farms available in the invite form |
| `POST` | `/team/invitations` | `team.invite` | Invite a member |
| `PATCH` | `/team/members/:id` | `team.member.deactivate` for status changes | Activate or deactivate a member |
| `POST` | `/team/invitations/:id/resend` | `team.invite` | Resend an invitation |
| `POST` | `/team/roles` | `roles.manage` (owner-only) | Create a role |
| `PATCH` | `/team/roles/:id` | `roles.manage` (owner-only) | Update a role |
| `POST` | `/team/roles/:id/clone` | `roles.manage` (owner-only) | Clone a role |
| `DELETE` | `/team/roles/:id` | `roles.manage` (owner-only) | Delete a role |

`TeamService` calls `getMembers`, `getRoles`, and `getFarms` on page load. Member search, status, role, and farm filters are currently applied in the browser. The screen does not currently call the summary, audit-log, permission-catalog, ownership-transfer, member-activity, or invitation-acceptance endpoints from the broader reference.

## 3. Response DTOs

The frontend DTO mapper expects the following wire fields. It converts these snake_case fields to the camelCase UI models.

### Member

```json
{
  "id": "m_123",
  "name": "Sara Ali",
  "email": "sara@example.com",
  "phone": "",
  "role_id": "role_agronomist",
  "status": "pending",
  "farm_access_mode": "selected",
  "farm_ids": ["farm_1"],
  "last_active_at": null
}
```

- `status`: `active`, `pending`, or `inactive`.
- `phone` is a string in the frontend type. Return `""` when no phone is set (the database may store `NULL`).
- `last_active_at` is an ISO 8601 timestamp or `null`.
- `farm_access_mode`: `all` or `selected`. Return an empty `farm_ids` array when mode is `all`.

**Shape difference from the supplied reference:** the current frontend DTO is flat (`role_id`, `farm_access_mode`, `farm_ids`), not nested under `role` and `farm_access`. Returning the reference's nested object requires changing the frontend adapter; for a drop-in integration, return the flat shape above.

### Role

```json
{
  "id": "role_agronomist",
  "name": "Agronomist",
  "name_ar": "مهندس زراعي",
  "description": "Monitors soil and crop health.",
  "description_ar": "يتابع التربة وصحة المحاصيل.",
  "is_owner": false,
  "is_custom": false,
  "permissions": ["farms.view", "soil.view", "academy.view"]
}
```

The UI needs `is_owner`, `is_custom`, and both Arabic and English display fields. The supplied reference uses `is_system` and `is_default`; those names do not replace the fields expected by the current DTO mapper. Additional fields such as `member_count` are safe, but are not currently required.

### Farm option

```json
{
  "id": "farm_1",
  "name": "North Farm",
  "name_ar": "المزرعة الشمالية"
}
```

## 4. Request and response details

### Load members, roles, and farms

```http
GET /team/members?page=1&limit=100
GET /team/roles?page=1&limit=100
GET /team/farm-options?page=1&limit=100
```

Each route returns the paginated envelope from section 1. The frontend adapter combines all pages and maps each item using `team.dto.ts`.

### Invite a member

```http
POST /team/invitations
```

```json
{
  "name": "Sara Ali",
  "email": "sara@example.com",
  "phone": "",
  "role_id": "role_agronomist",
  "farm_access": {
    "mode": "selected",
    "farm_ids": ["farm_1", "farm_2"]
  }
}
```

Return `201 Created` with the created **member DTO** from section 3, with `status: "pending"` and `last_active_at: null`. Send the invitation email and include an expiry in the email flow; the current UI does not consume an `invitation` object in the response.

### Change member status

```http
PATCH /team/members/m_123
```

```json
{ "status": "inactive" }
```

`status` is `active` or `inactive`; return the updated member DTO. The frontend uses this operation to deactivate and reactivate members. Protect the Farm Owner from status changes. Deactivation should revoke active sessions as described in the supplied reference.

### Resend an invitation

```http
POST /team/invitations/m_123/resend
```

Return `204 No Content` on success. Only pending invitations can be resent. Resending should invalidate the old token and issue a new expiry.

### Create or update a role

```http
POST /team/roles
PATCH /team/roles/role_custom_1
```

Both operations accept and return a role DTO. The write body is:

```json
{
  "name": "Greenhouse Lead",
  "name_ar": "مسؤول الصوبة",
  "description": "Soil and irrigation access.",
  "description_ar": "صلاحيات التربة والري.",
  "permissions": ["soil.view", "soil.thresholds.edit", "irrigation.manual"]
}
```

All fields are sent on both create and update. The UI resolves selected template roles into the final permission set before submitting. It does **not** send `template_ids`; store the submitted `permissions` as the role's complete permission set. The server sets `is_custom` and returns the corresponding role DTO.

### Clone a role

```http
POST /team/roles/role_operator/clone
```

The current UI submits the same full role write body as create/update, with its edited name, descriptions, and final permissions. Use that body as the new role; do not rely on a `{ "name": "..." }`-only request. Return the created role DTO.

### Delete a role

```http
DELETE /team/roles/role_custom_1
```

Return `204 No Content`. If any member is assigned to the role, return `409 ROLE_IN_USE`. The current UI has no reassignment flow, so do not silently move members to another role.

## 5. Permissions and validation

- Enforce account scope and permission checks on the server for every request. UI visibility is not an authorization boundary.
- `team.view` guards member and role reads; `team.invite` guards invitations and farm options; `team.member.deactivate` guards status changes; `roles.manage` is owner-only and guards role mutations.
- Do not allow modifying or deleting the Farm Owner role, assigning it to an invite, or changing the owner's status.
- Email is required, valid, normalized to lowercase, and unique per account (case-insensitive).
- Member name is required and trimmed (the supplied reference specifies 2–80 characters). Phone is optional; when present, validate as E.164.
- The role must exist in the caller's account and must not be the Farm Owner role.
- `farm_access.mode` must be `all` or `selected`. For `selected`, require at least one farm ID belonging to the account and within the caller's assignable scope. For `all`, require or normalize `farm_ids` to `[]`.
- Role names are required, trimmed, 2–60 characters, and unique per account (case-insensitive).
- Permissions must be known keys. Reject owner-only permissions on custom role writes. The UI filters owner-only permissions locally, but the backend must validate them independently.
- A custom role in use cannot be deleted without a reassignment flow. The current frontend expects the no-reassignment case to fail with `ROLE_IN_USE`.
- Keep role permissions and farm-access changes effective immediately and invalidate any server-side permission cache.

Permission keys currently declared by the frontend:

```text
farms.view, farms.edit, farms.profile.edit, farms.delete
zones.view, zones.edit
soil.view, soil.export, soil.thresholds.edit
devices.view, irrigation.manual, irrigation.schedule.edit, irrigation.ai.approve
ai.assistant, ai.diagnosis, planner.edit, reports.view, reports.export
subs.view, subs.manage, payment.methods, insurance.view, insurance.apply
store.browse, store.checkout, orders.view, orders.cancel, returns.request
academy.view, team.view, team.invite, team.member.edit, team.member.deactivate
roles.manage, settings.view, settings.edit
```

The current UI marks these as owner-only: `farms.delete`, `payment.methods`, `team.member.edit`, `team.member.deactivate`, and `roles.manage`. The Farm Owner role is represented with `is_owner: true`.

## 6. Error responses

The supplied reference uses a nested `error` object. The current frontend interceptor reads `code`, `message`, and `details` from the top level, so either return the flat shape below or update the interceptor to unwrap the nested shape before integration. For a drop-in integration, return:

```json
{
  "code": "ROLE_IN_USE",
  "message": "Role is assigned to members.",
  "details": {}
}
```

The frontend maps these codes to localized form or notification messages:

| HTTP | Code | When |
|---|---|---|
| `400` or `422` | `INVALID_NAME` | Missing/invalid name |
| `400` or `422` | `INVALID_EMAIL` | Invalid email |
| `409` | `DUPLICATE_EMAIL` | Email already belongs to a member in the account |
| `422` | `INVALID_ROLE` | Role missing, unknown, or Farm Owner |
| `422` | `INVALID_FARM_ACCESS` | Empty/invalid selected farm scope |
| `409` | `ROLE_NAME_TAKEN` | Role name already exists |
| `409` | `ROLE_IN_USE` | Role still has assigned members |
| `403` | `OWNER_ROLE_PROTECTED` | Attempt to mutate the Farm Owner or its member |
| `404` | `MEMBER_NOT_FOUND` | Member does not exist in the caller's account |
| `404` | `ROLE_NOT_FOUND` | Role does not exist in the caller's account |
| `409` | `INVITATION_NOT_PENDING` | Invitation cannot be resent in its current state |
| `5xx` | `SERVICE_UNAVAILABLE` | Temporary backend failure |

Also use `401` for missing/expired authentication and `403` for missing permissions or farm scope. Return `404` rather than disclosing whether a resource exists in another account.

## 7. Not part of this frontend slice

The supplied API reference also describes login/profile, invitation acceptance, `/team/summary`, permission catalog, member activity, audit log, ownership transfer, and guards for other product modules. Those are valid broader backend requirements, but the current Team screen's `TeamService` does not call them. They can be implemented separately without blocking integration of the ten endpoints in section 2.

The permission matrix and role templates are currently declared in `team.permissions.ts` on the frontend. A future `/team/permissions` endpoint can make the backend the single source of truth, but the current UI does not load it.

## 8. Endpoint acceptance tests

Use these as manual smoke tests or translate them into backend integration tests. Requests assume a valid owner token for the test account and the `/api/v1` prefix from section 1. Replace example IDs with IDs returned by your test environment. JSON below is the response body the frontend expects.

### Test setup

The test account should have one Farm Owner, at least one active member, the default roles, and at least one farm. Use a fresh email and unique role names for each run. Run tests in order where a later test uses an ID created earlier.

### 8.1 List members

```http
GET /team/members?page=1&limit=100
Authorization: Bearer <owner_token>
```

Expect `200 OK`, the paginated envelope, and member records in the frontend DTO shape:

```json
{
  "data": [
    {
      "id": "m3",
      "name": "Youssef Samir",
      "email": "youssef@example.com",
      "phone": "",
      "role_id": "role_agronomist",
      "status": "active",
      "farm_access_mode": "selected",
      "farm_ids": ["farm_1", "farm_2"],
      "last_active_at": "2026-11-30T16:45:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 100, "total": 6 }
}
```

### 8.2 List roles

```http
GET /team/roles?page=1&limit=100
Authorization: Bearer <owner_token>
```

Expect `200 OK`; verify the owner and custom-role flags and bilingual fields are present:

```json
{
  "data": [
    {
      "id": "role_owner",
      "name": "Farm Owner",
      "name_ar": "مالك المزرعة",
      "description": "Full access to the farm and team.",
      "description_ar": "وصول كامل إلى المزرعة والفريق.",
      "is_owner": true,
      "is_custom": false,
      "permissions": ["farms.view", "team.view", "roles.manage"]
    }
  ],
  "meta": { "page": 1, "limit": 100, "total": 5 }
}
```

The `permissions` array above is abbreviated for readability; return the role's complete permission set.

### 8.3 List farm options

```http
GET /team/farm-options?page=1&limit=100
Authorization: Bearer <owner_token>
```

Expect `200 OK`:

```json
{
  "data": [
    { "id": "farm_1", "name": "North Farm", "name_ar": "المزرعة الشمالية" }
  ],
  "meta": { "page": 1, "limit": 100, "total": 3 }
}
```

Only return farms the caller is allowed to assign.

### 8.4 Invite a member

```http
POST /team/invitations
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "name": "Sara Ali",
  "email": "sara.integration@example.com",
  "phone": "+201001234567",
  "role_id": "role_agronomist",
  "farm_access": { "mode": "selected", "farm_ids": ["farm_1"] }
}
```

Expect `201 Created`, an invitation email, and a pending member DTO:

```json
{
  "id": "m_test_101",
  "name": "Sara Ali",
  "email": "sara.integration@example.com",
  "phone": "+201001234567",
  "role_id": "role_agronomist",
  "status": "pending",
  "farm_access_mode": "selected",
  "farm_ids": ["farm_1"],
  "last_active_at": null
}
```

Save the returned ID as `INVITED_MEMBER_ID`.

### 8.5 Change a member's status

Use a non-owner active test member; do not use the pending invitation above.

```http
PATCH /team/members/m3
Authorization: Bearer <owner_token>
Content-Type: application/json

{ "status": "inactive" }
```

Expect `200 OK` with the member DTO returned and `"status": "inactive"`. Repeat with `{ "status": "active" }`; expect `"status": "active"`. Attempting the same operation on the Farm Owner must return `403` with code `OWNER_ROLE_PROTECTED`.

### 8.6 Resend an invitation

Use `INVITED_MEMBER_ID` returned by test 8.4:

```http
POST /team/invitations/INVITED_MEMBER_ID/resend
Authorization: Bearer <owner_token>
```

Expect `204 No Content`, a newly sent email, and an invalidated old invitation token. Attempting to resend an active member's invitation must fail with `409` and code `INVITATION_NOT_PENDING`.

### 8.7 Create a role

```http
POST /team/roles
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "name": "Integration Role A",
  "name_ar": "دور اختبار أ",
  "description": "Created by the API smoke test.",
  "description_ar": "تم إنشاؤه بواسطة اختبار الواجهة.",
  "permissions": ["soil.view", "irrigation.manual"]
}
```

Expect `201 Created`, with a new role ID, `is_owner: false`, `is_custom: true`, and exactly the submitted assignable permissions. Save the ID as `CREATED_ROLE_ID`.

### 8.8 Update a role

```http
PATCH /team/roles/CREATED_ROLE_ID
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "name": "Integration Role A Updated",
  "name_ar": "دور اختبار أ بعد التحديث",
  "description": "Updated by the API smoke test.",
  "description_ar": "تم تحديثه بواسطة اختبار الواجهة.",
  "permissions": ["soil.view"]
}
```

Expect `200 OK` with the same role ID, updated names/descriptions, and only `["soil.view"]` in `permissions`.

### 8.9 Clone a role

```http
POST /team/roles/role_operator/clone
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "name": "Integration Role Clone",
  "name_ar": "نسخة دور الاختبار",
  "description": "Cloned by the API smoke test.",
  "description_ar": "نسخة تم إنشاؤها بواسطة اختبار الواجهة.",
  "permissions": ["farms.view", "soil.view"]
}
```

Expect `201 Created` with a new ID different from `role_operator`, `is_owner: false`, `is_custom: true`, and the submitted fields and permissions. Save the ID as `CLONED_ROLE_ID`.

### 8.10 Delete a role

Delete the unassigned roles created above:

```http
DELETE /team/roles/CLONED_ROLE_ID
Authorization: Bearer <owner_token>
```

Expect `204 No Content`; a subsequent roles list must not include that ID. Repeat for `CREATED_ROLE_ID`. As a negative test, delete a role that still has an assigned member and expect `409` with code `ROLE_IN_USE`; the role and its member assignments must remain unchanged.

### Shared negative checks

- Repeat a protected request without a token: expect `401`.
- Use a token without the endpoint's permission: expect `403`.
- Invite the same email twice, varying email case: the second request must fail with `409` and code `DUPLICATE_EMAIL`.
- Submit an unknown role or a selected farm outside the caller's account/scope: expect `422` and `INVALID_ROLE` or `INVALID_FARM_ACCESS`.
- Submit an owner-only permission on a custom role: reject it with `422`; never store it.

## 9. Frontend integration checklist

- [ ] Implement the ten endpoints in section 2 with the DTO field names in section 3 and passing checks in section 8.
- [ ] Keep list pagination, but ensure the frontend adapter loads every page because the current service returns full arrays.
- [ ] Map backend error codes into the frontend's `TeamServiceError` codes.
- [ ] Add an HTTP-backed `TeamService` and inject it through `TeamServiceProvider`; the provider currently defaults to `MockTeamService`.
- [ ] Confirm the environment's `VITE_API_BASE_URL` includes the `/api/v1` prefix.
- [ ] Verify owner protection, permission checks, farm scope, invitation expiry, and role-in-use behavior on the backend.
