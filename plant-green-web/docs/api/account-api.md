# Account API — Endpoints and Data

> **ملاحظة:** هذه endpoints مقترحة للتنفيذ؛ الواجهة الحالية تستخدم بيانات mock ولا تتصل بـ API فعلي.
>
> لكل endpoint: **Request** هي البيانات التي يرسلها frontend، و**Response** هي البيانات التي يرجعها backend.

## Farms

### `GET /api/v1/farms`

**Request:** لا يوجد.

**Response — قائمة المزارع:**
```json
[
  {
    "id": "farm-north",
    "name": "North Valley Farm",
    "location": "Fayoum, Egypt"
  }
]
```

### `GET /api/v1/farms/{farmId}`

**Request:** `farmId` في المسار، مثال: `farm-north`.

**Response — تفاصيل المزرعة:**
```json
{
  "id": "farm-north",
  "name": "North Valley Farm",
  "location": "Fayoum, Egypt",
  "size": 48,
  "areaUnit": "acre",
  "soilType": "clay-loam",
  "mainCrops": ["Wheat", "Corn"],
  "description": "Open-field crops",
  "imageUrl": null,
  "documents": [],
  "insuranceSummary": null
}
```

### `PUT /api/v1/farms/{farmId}`

**Request:** `multipart/form-data`:
- `farm`: JSON object يحتوي `name`, `location`, `size`, `areaUnit`, `soilType`, `mainCrops`, `description`.
- اختياري: `farmImage` ملف الصورة.
- اختياري: `newDocument` ملف المستند و`newDocumentType` نوعه.

**Response — المزرعة بعد الحفظ:** نفس بنية تفاصيل المزرعة أعلاه، مع روابط الصورة والمستندات وملخص التأمين.

## Profile

### `GET /api/v1/account/profile`

**Request:** لا يوجد.

**Response:**
```json
{
  "firstName": "Alex",
  "lastName": "Morgan",
  "email": "alex.morgan@plantgreen.example",
  "phone": "1012345678",
  "dateOfBirth": "1990-04-15",
  "profilePicture": null
}
```

### `PUT /api/v1/account/profile`

**Request:** `multipart/form-data`:
- `firstName`, `lastName`, `email`, `phone`, `dateOfBirth`.
- اختياري: `profilePicture` ملف الصورة الجديدة، أو `removeProfilePicture=true` لحذف الصورة الحالية. استخدم أحد الخيارين فقط.

**Response — الملف الشخصي بعد الحفظ (JSON):**
```json
{
  "firstName": "Alex",
  "lastName": "Morgan",
  "email": "alex.morgan@plantgreen.example",
  "phone": "1012345678",
  "dateOfBirth": "1990-04-15",
  "profilePicture": {
    "id": "asset-avatar-18",
    "url": "https://cdn.example/avatar.png",
    "fileName": "avatar.png"
  }
}
```
إذا لم توجد صورة أو تم حذفها، تكون قيمة `profilePicture` هي `null`.

## Business profile ِ(onbording State after login يعم عمر دي علشان بعد ما يسجل اعرف هو مين و مسجل عندي عايز اي  تجميع بيانات)

### `GET /api/v1/account/business-profile`

**Request:** لا يوجد.

**Response:**
```json
{
  "legalCompanyName": "Plant Green Agriculture LLC",
  "brandName": "Plant Green",
  "vatNumber": "",
  "industry": "crop-production",
  "companyRegistrationDocument": null,
  "website": "",
  "facebook": "",
  "instagram": "",
  "twitterX": "",
  "linkedin": ""
}
```

### `PUT /api/v1/account/business-profile`

**Request:** `multipart/form-data`:
- `legalCompanyName`, `brandName`, `vatNumber`, `industry`.
- `website`, `facebook`, `instagram`, `twitterX`, `linkedin`.
- اختياري: `companyRegistrationDocument` ملف، أو `removeRegistrationDocument=true` لحذفه.

**Response — بيانات الشركة بعد الحفظ:** نفس بنية `GET /api/v1/account/business-profile`، مع كائن المستند أو `null`.

## Security and sessions

### `GET /api/v1/account/security`

**Request:** لا يوجد.

**Response:**
```json
{ "twoFactorEnabled": false }
```

### `PUT /api/v1/account/password`

**Request — JSON:**
```json
{
  "currentPassword": "Current!Pass2026",
  "newPassword": "New!Pass2026"
}
```

**Response:** `204 No Content` (لا توجد بيانات في الاستجابة).

### `PUT /api/v1/account/security/two-factor`

**Request — JSON:**
```json
{ "enabled": true }
```

**Response — JSON:**
```json
{ "twoFactorEnabled": true }
```

### `GET /api/v1/account/sessions`

**Request:** لا يوجد.

**Response — قائمة الجلسات:**
```json
[
  {
    "id": "session-current",
    "device": "Windows PC",
    "browser": "Chrome",
    "location": "Cairo, Egypt",
    "lastActivity": "2026-12-02T00:20:00Z",
    "isCurrentDevice": true
  }
]
```

### `DELETE /api/v1/account/sessions/{sessionId}`

**Request:** `sessionId` في المسار، مثال: `session-mobile`. لا يوجد body.

**Response:** `204 No Content` (لا توجد بيانات في الاستجابة).

## Notification preferences

### `GET /api/v1/account/notification-preferences`

**Request:** لا يوجد.

**Response:**
```json
{
  "irrigation": { "inApp": true, "email": true },
  "soilMoisture": { "inApp": true, "email": false },
  "weather": { "inApp": true, "email": true },
  "deviceSensor": { "inApp": true, "email": true },
  "security": { "inApp": true, "email": true },
  "teamActivity": { "inApp": true, "email": false },
  "systemUpdates": { "inApp": true, "email": false }
}
```

### `PUT /api/v1/account/notification-preferences`

**Request — JSON:** نفس كائن تفضيلات الإشعارات في استجابة `GET`.

**Response — JSON:** كائن تفضيلات الإشعارات بعد الحفظ، بنفس البنية.

## Account preferences

### `GET /api/v1/account/preferences`

**Request:** لا يوجد.

**Response:**
```json
{ "defaultFarmId": "farm-north" }
```

### `PUT /api/v1/account/preferences`

**Request — JSON:**
```json
{ "defaultFarmId": "farm-west" }
```

**Response — JSON:**
```json
{ "defaultFarmId": "farm-west" }
```

## Privacy and requests

### `GET /api/v1/account/privacy-settings`

**Request:** لا يوجد.

**Response:**
```json
{ "shareMinimumDataWithAI": false }
```

### `PATCH /api/v1/account/privacy-settings`

**Request — JSON:**
```json
{ "shareMinimumDataWithAI": true }
```

**Response — JSON:**
```json
{ "shareMinimumDataWithAI": true }
```

### `POST /api/v1/account/data-export-requests`

**Request:** لا يوجد body؛ الطلب يخص المستخدم المسجل دخوله.

**Response — `202 Accepted`:**
```json
{
  "id": "export-20261202-018",
  "status": "queued",
  "requestedAt": "2026-12-02T16:08:00Z"
}
```

### `POST /api/v1/account/deletion-requests`

**Request:** لا يوجد body؛ الطلب يخص المستخدم المسجل دخوله، والواجهة تطلب تأكيده قبل الإرسال.

**Response — `202 Accepted`:**
```json
{
  "id": "deletion-20261202-004",
  "status": "pending_confirmation",
  "requestedAt": "2026-12-02T16:10:00Z"
}
```

## File content

### `GET /api/v1/assets/{assetId}/content`

**Request:** `assetId` في المسار؛ اختياري `?download=true`.

**Response:** محتوى الملف بصيغة ثنائية، مثل `application/pdf` أو `image/png`.

## Allowed values

- `areaUnit`: `m2`, `acre`
- `soilType`: `clay-loam`, `sandy-loam`, `loam`, `silt`, `sandy`, `clay`
- `industry`: `crop-production`, `livestock`, `agri-technology`, `farm-equipment`, `irrigation`, `agricultural-inputs`, `food-processing`, `other`
- `newDocumentType`: `ownership_deed`, `farm_license`, `soil_analysis`
- `inApp`, `email`, `twoFactorEnabled`, `enabled`, `shareMinimumDataWithAI`: Boolean
